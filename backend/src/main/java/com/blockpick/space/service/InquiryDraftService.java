package com.blockpick.space.service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.explanation.domain.InquiryFacts;
import com.blockpick.explanation.service.InquiryDraftGenerator;
import com.blockpick.space.dto.BudgetEstimateResponse;
import com.blockpick.space.dto.InquiryDraftRequest;
import com.blockpick.space.dto.InquiryDraftResponse;
import com.blockpick.space.dto.SpaceOverviewResponse;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class InquiryDraftService {

    static final String SOURCE_AI = "ai";
    static final String SOURCE_TEMPLATE = "template";
    // 같은 조건은 버전 5개까지만 새로 만들고 그 뒤로는 돌려씀 (비로그인도 쓸 수 있어 호출 수를 묶어 둠)
    static final int MAX_VERSIONS = 5;
    private static final int CACHE_SIZE = 500;
    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");
    private static final int MONTHS_PER_YEAR = 12;
    private static final String DEFAULT_SPACE = "작은 평수";
    private static final Map<BusinessCategory, String> CATEGORY_LABELS = Map.of(
            BusinessCategory.CAFE, "카페",
            BusinessCategory.FOOD, "음식점",
            BusinessCategory.FASHION, "의류·잡화 매장",
            BusinessCategory.BEAUTY, "뷰티 매장",
            BusinessCategory.CRAFT, "공방·소품 매장",
            BusinessCategory.ETC, "매장");

    private final SpaceService spaceService;
    private final InquiryDraftGenerator generator;
    private final Map<String, String> drafts = Collections.synchronizedMap(
            new LinkedHashMap<>(CACHE_SIZE, 0.75f, true) {
                @Override
                protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {
                    return size() > CACHE_SIZE;
                }
            });

    public InquiryDraftService(SpaceService spaceService, InquiryDraftGenerator generator) {
        this.spaceService = spaceService;
        this.generator = generator;
    }

    public InquiryDraftResponse draft(String alleyCode, InquiryDraftRequest request) {
        SpaceOverviewResponse overview = spaceService.overview(alleyCode, request.budget(), request.category());
        int version = request.attempt() % MAX_VERSIONS + 1;
        InquiryFacts facts = new InquiryFacts(overview.alleyName(), CATEGORY_LABELS.get(request.category()),
                describeSpace(overview.budgetEstimate()), moveIn(LocalDate.now(SEOUL)), version);
        if (!generator.isAvailable()) {
            return template(facts);
        }
        String key = String.join("|", alleyCode, request.category().name(), String.valueOf(request.budget()),
                String.valueOf(version));
        String cached = drafts.get(key);
        if (cached != null) {
            return new InquiryDraftResponse(cached, SOURCE_AI);
        }
        try {
            String message = generator.generate(facts);
            drafts.put(key, message);
            return new InquiryDraftResponse(message, SOURCE_AI);
        } catch (RuntimeException exception) {
            log.warn("문의 문장 생성 실패, 기본 문장으로 대신함: {}", alleyCode, exception);
            return template(facts);
        }
    }

    static String describeSpace(BudgetEstimateResponse estimate) {
        if (estimate == null) {
            return DEFAULT_SPACE;
        }
        return estimate.pyeong() + "평(" + estimate.areaSqm() + "㎡) 내외, 월세 " + estimate.monthlyBudget() + "만 원 이하";
    }

    // 다음 달부터 두 달 사이 입주. 예: 12월이면 "1~2월 입주"
    static String moveIn(LocalDate today) {
        int first = today.getMonthValue() % MONTHS_PER_YEAR + 1;
        int second = first % MONTHS_PER_YEAR + 1;
        return first + "~" + second + "월 입주";
    }

    private static InquiryDraftResponse template(InquiryFacts facts) {
        String message = "안녕하세요. " + facts.alleyName() + " 근처에서 " + facts.categoryLabel()
                + " 창업을 준비하고 있어요. 1층 " + facts.spaceDescription() + " 매물이 " + facts.moveIn()
                + " 가능하면 보증금과 권리금 조건과 함께 연락 부탁드립니다.";
        return new InquiryDraftResponse(message, SOURCE_TEMPLATE);
    }
}
