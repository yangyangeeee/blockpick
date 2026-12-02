package com.blockpick.trend.service;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.blockpick.alley.domain.Alley;
import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.alley.domain.Quarter;
import com.blockpick.alley.repository.AlleyPopulationRepository;
import com.blockpick.alley.repository.AlleyRepository;
import com.blockpick.alley.repository.AlleyTotal;
import com.blockpick.global.exception.NotFoundException;
import com.blockpick.global.exception.ServiceUnavailableException;
import com.blockpick.photo.domain.AlleyPhoto;
import com.blockpick.photo.service.PhotoService;
import com.blockpick.recommendation.domain.Indicator;
import com.blockpick.recommendation.domain.IndicatorScore;
import com.blockpick.recommendation.domain.ScoreDetail;
import com.blockpick.recommendation.service.HighlightWriter;
import com.blockpick.trend.domain.AlleyTrend;
import com.blockpick.trend.domain.AlleyTrendId;
import com.blockpick.trend.domain.RankChange;
import com.blockpick.trend.domain.SearchSort;
import com.blockpick.trend.dto.AlleySearchResponse;
import com.blockpick.trend.dto.PopularAlleyResponse;
import com.blockpick.trend.dto.PopularAlleysResponse;
import com.blockpick.trend.dto.RankedAlleyResponse;
import com.blockpick.trend.dto.RankingResponse;
import com.blockpick.trend.dto.SearchAlleyResponse;
import com.blockpick.trend.dto.TrendingAlleyResponse;
import com.blockpick.trend.dto.TrendingAlleysResponse;
import com.blockpick.trend.repository.AlleyTrendRepository;

import lombok.RequiredArgsConstructor;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TrendService {

    static final BusinessCategory ALL_CATEGORIES = BusinessCategory.ETC;
    static final int TRENDING_LIMIT = 5;
    static final int RANKING_LIMIT = 50;
    static final int POPULAR_LIMIT = 5;
    static final int SEARCH_LIMIT = 20;
    static final int TAG_LIMIT = 2;
    static final String SEOUL_NAME = "서울";
    static final String NOT_READY_MESSAGE = "골목 순위를 준비하고 있어요. 잠시 후 다시 시도해 주세요";
    static final String DISTRICT_NOT_FOUND_MESSAGE = "자치구를 찾을 수 없어요";
    private static final String ADDRESS_SEPARATOR = " ";
    private static final String LIKE_ESCAPE = "!";

    private final AlleyTrendRepository alleyTrendRepository;
    private final AlleyPopulationRepository alleyPopulationRepository;
    private final AlleyRepository alleyRepository;
    private final JsonMapper jsonMapper;
    private final PhotoService photoService;

    private record Candidate(AlleyTrend trend, ScoreDetail detail) {
    }

    public TrendingAlleysResponse trending() {
        Quarter quarter = latestQuarter();
        List<AlleyTrend> top = alleyTrendRepository
                .findRanking(quarter.code(), ALL_CATEGORIES.name(), null, PageRequest.of(0, TRENDING_LIMIT));
        Map<String, AlleyPhoto> photos = photoService.findAll(codesOf(top));
        List<TrendingAlleyResponse> alleys = top.stream()
                .map(trend -> {
                    AlleyPhoto photo = photos.get(trend.getAlley().getCode());
                    return new TrendingAlleyResponse(
                            trend.getAlley().getCode(),
                            trend.getTrendRank(),
                            trend.getAlley().getDisplayName(),
                            addressOf(trend.getAlley()),
                            trend.roundedScore(),
                            HighlightWriter.summary(detailOf(trend)),
                            photo == null ? null : photo.getImageUrl(),
                            photo == null ? null : photo.credit());
                })
                .toList();
        return new TrendingAlleysResponse(quarter.label(), alleys);
    }

    public RankingResponse ranking(BusinessCategory category, String districtCode) {
        Quarter quarter = latestQuarter();
        String categoryCode = categoryCodeOf(category);
        List<String> current = alleyTrendRepository.findRankedCodes(quarter.code(), categoryCode, districtCode);
        if (current.isEmpty()) {
            throw new NotFoundException(DISTRICT_NOT_FOUND_MESSAGE);
        }
        Map<String, Integer> previousRanks = positionsOf(
                alleyTrendRepository.findRankedCodes(quarter.minusQuarters(1).code(), categoryCode, districtCode));
        List<AlleyTrend> top = alleyTrendRepository.findRanking(quarter.code(), categoryCode, districtCode,
                PageRequest.of(0, RANKING_LIMIT));
        Map<String, AlleyPhoto> photos = photoService.findAll(codesOf(top));

        List<RankedAlleyResponse> alleys = new ArrayList<>(top.size());
        for (int index = 0; index < top.size(); index++) {
            AlleyTrend trend = top.get(index);
            int rank = index + 1;
            alleys.add(new RankedAlleyResponse(
                    trend.getAlley().getCode(),
                    rank,
                    trend.getAlley().getDisplayName(),
                    trend.getAlley().getGuName(),
                    trend.roundedScore(),
                    RankChange.of(previousRanks.get(trend.getAlley().getCode()), rank),
                    thumbnailOf(photos.get(trend.getAlley().getCode()))));
        }
        String regionName = districtCode == null ? SEOUL_NAME : top.getFirst().getAlley().getGuName();
        return new RankingResponse(quarter.label(), regionName, current.size(), alleys);
    }

    public PopularAlleysResponse popular() {
        Quarter quarter = latestQuarter();
        List<String> current = codesByFootTraffic(quarter);
        Map<String, Integer> previousRanks = positionsOf(codesByFootTraffic(quarter.minusQuarters(1)));
        List<String> top = current.stream().limit(POPULAR_LIMIT).toList();
        Map<String, Alley> alleysByCode = alleyRepository.findAllById(top).stream()
                .collect(Collectors.toMap(Alley::getCode, Function.identity()));

        List<PopularAlleyResponse> alleys = new ArrayList<>(top.size());
        for (int index = 0; index < top.size(); index++) {
            Alley alley = alleysByCode.get(top.get(index));
            int rank = index + 1;
            alleys.add(new PopularAlleyResponse(rank, alley.getCode(), alley.getDisplayName(), alley.getGuName(),
                    RankChange.of(previousRanks.get(alley.getCode()), rank)));
        }
        return new PopularAlleysResponse(quarter.label(), alleys);
    }

    public AlleySearchResponse search(String query, BusinessCategory category, SearchSort sort) {
        Quarter quarter = latestQuarter();
        String keyword = query == null ? "" : query.replaceAll("\\s", "");
        if (keyword.isEmpty()) {
            return new AlleySearchResponse(quarter.label(), List.of());
        }
        List<Candidate> matched = alleyTrendRepository
                .search(quarter.code(), categoryCodeOf(category), "%" + escapeLike(keyword) + "%")
                .stream()
                .map(trend -> new Candidate(trend, detailOf(trend)))
                .sorted(comparatorOf(sort))
                .limit(SEARCH_LIMIT)
                .toList();
        Map<String, AlleyPhoto> photos = photoService.findAll(
                codesOf(matched.stream().map(Candidate::trend).toList()));
        List<SearchAlleyResponse> alleys = matched.stream()
                .map(candidate -> toSearchAlley(candidate, photos.get(candidate.trend().getAlley().getCode())))
                .toList();
        return new AlleySearchResponse(quarter.label(), alleys);
    }

    public Integer scoreOf(String alleyCode, BusinessCategory category) {
        return alleyTrendRepository.findLatestQuarter()
                .flatMap(quarter -> alleyTrendRepository.findById(
                        new AlleyTrendId(quarter, categoryCodeOf(category), alleyCode)))
                .map(AlleyTrend::roundedScore)
                .orElse(null);
    }

    public Map<String, Integer> scoreChanges(Collection<String> alleyCodes) {
        Optional<Quarter> latest = alleyTrendRepository.findLatestQuarter().map(Quarter::parse);
        if (alleyCodes.isEmpty() || latest.isEmpty()) {
            return Map.of();
        }
        Map<String, Integer> current = roundedScores(latest.get(), alleyCodes);
        Map<String, Integer> previous = roundedScores(latest.get().minusQuarters(1), alleyCodes);
        Map<String, Integer> changes = new HashMap<>();
        current.forEach((code, score) -> {
            if (previous.containsKey(code)) {
                changes.put(code, score - previous.get(code));
            }
        });
        return changes;
    }

    private Map<String, Integer> roundedScores(Quarter quarter, Collection<String> alleyCodes) {
        return alleyTrendRepository
                .findByIdQuarterAndIdCategoryCodeAndIdAlleyCodeIn(quarter.code(), ALL_CATEGORIES.name(), alleyCodes)
                .stream()
                .collect(Collectors.toMap(trend -> trend.getId().getAlleyCode(), AlleyTrend::roundedScore));
    }

    private Quarter latestQuarter() {
        return alleyTrendRepository.findLatestQuarter()
                .map(Quarter::parse)
                .orElseThrow(() -> new ServiceUnavailableException(NOT_READY_MESSAGE));
    }

    private String categoryCodeOf(BusinessCategory category) {
        return (category == null ? ALL_CATEGORIES : category).name();
    }

    private List<String> codesByFootTraffic(Quarter quarter) {
        return alleyPopulationRepository.findTotalsInQuarter(quarter.code()).stream()
                .sorted(Comparator.comparingInt(AlleyTotal::total).reversed()
                        .thenComparing(AlleyTotal::alleyCode))
                .map(AlleyTotal::alleyCode)
                .toList();
    }

    private Map<String, Integer> positionsOf(List<String> rankedCodes) {
        Map<String, Integer> positions = new HashMap<>();
        for (int index = 0; index < rankedCodes.size(); index++) {
            positions.put(rankedCodes.get(index), index + 1);
        }
        return positions;
    }

    private Comparator<Candidate> comparatorOf(SearchSort sort) {
        Comparator<Candidate> byRank = Comparator.comparingInt(candidate -> candidate.trend().getTrendRank());
        Comparator<Candidate> primary = switch (sort) {
            case FIT -> byRank;
            case FOOT_TRAFFIC -> Comparator.comparing(this::footTrafficOf,
                    Comparator.nullsLast(Comparator.reverseOrder()));
            case RENT -> Comparator.comparing((Candidate candidate) -> candidate.detail().monthlyRent(),
                    Comparator.nullsLast(Comparator.naturalOrder()));
            case COMPETITION -> Comparator.comparingInt(candidate -> candidate.detail().competitorCount());
        };
        return primary.thenComparing(byRank);
    }

    private Double footTrafficOf(Candidate candidate) {
        IndicatorScore score = candidate.detail().indicators().get(Indicator.FOOT_TRAFFIC);
        return score == null ? null : score.value();
    }

    private SearchAlleyResponse toSearchAlley(Candidate candidate, AlleyPhoto photo) {
        Alley alley = candidate.trend().getAlley();
        return new SearchAlleyResponse(
                alley.getCode(),
                alley.getDisplayName(),
                addressOf(alley),
                candidate.trend().roundedScore(),
                HighlightWriter.highlights(candidate.detail()).stream().limit(TAG_LIMIT).toList(),
                thumbnailOf(photo));
    }

    private List<String> codesOf(List<AlleyTrend> trends) {
        return trends.stream().map(trend -> trend.getAlley().getCode()).toList();
    }

    private String thumbnailOf(AlleyPhoto photo) {
        return photo == null ? null : photo.getThumbnailUrl();
    }

    private ScoreDetail detailOf(AlleyTrend trend) {
        return jsonMapper.readValue(trend.getScoreDetail(), ScoreDetail.class);
    }

    private String addressOf(Alley alley) {
        return alley.getGuName() + ADDRESS_SEPARATOR + alley.getDongName();
    }

    private static String escapeLike(String keyword) {
        return keyword.replace(LIKE_ESCAPE, LIKE_ESCAPE + LIKE_ESCAPE)
                .replace("%", LIKE_ESCAPE + "%")
                .replace("_", LIKE_ESCAPE + "_");
    }
}
