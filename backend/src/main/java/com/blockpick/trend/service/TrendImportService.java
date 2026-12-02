package com.blockpick.trend.service;

import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.List;

import org.springframework.jdbc.core.BatchPreparedStatementSetter;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.alley.domain.Quarter;
import com.blockpick.alley.repository.AlleyPopulationRepository;
import com.blockpick.trend.domain.TrendRow;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class TrendImportService {

    private static final String DELETE_SQL = "delete from alley_trend where quarter = ?";
    private static final String INSERT_SQL = """
            insert into alley_trend (quarter, category_code, alley_code, trend_rank, score, score_detail)
            values (?, ?, ?, ?, ?, ?)
            """;

    private final AlleyPopulationRepository alleyPopulationRepository;
    private final TrendCalculator trendCalculator;
    private final JdbcTemplate jdbcTemplate;

    public Quarter latestDataQuarter() {
        return alleyPopulationRepository.findLatestQuarter()
                .map(Quarter::parse)
                .orElseThrow(() -> new IllegalStateException("유동인구 데이터가 적재되지 않음"));
    }

    @Transactional
    public void importLatest() {
        Quarter latest = latestDataQuarter();
        importQuarter(latest.minusQuarters(1));
        importQuarter(latest);
    }

    private void importQuarter(Quarter quarter) {
        jdbcTemplate.update(DELETE_SQL, quarter.code());
        int total = 0;
        for (BusinessCategory category : BusinessCategory.values()) {
            List<TrendRow> rows = trendCalculator.calculate(quarter, category);
            insert(quarter, category, rows);
            total += rows.size();
        }
        log.info("{} 골목 순위 {}건 저장", quarter.label(), total);
    }

    private void insert(Quarter quarter, BusinessCategory category, List<TrendRow> rows) {
        jdbcTemplate.batchUpdate(INSERT_SQL, new BatchPreparedStatementSetter() {
            @Override
            public void setValues(PreparedStatement statement, int index) throws SQLException {
                TrendRow row = rows.get(index);
                statement.setString(1, quarter.code());
                statement.setString(2, category.name());
                statement.setString(3, row.alleyCode());
                statement.setInt(4, row.trendRank());
                statement.setBigDecimal(5, row.score());
                statement.setString(6, row.scoreDetail());
            }

            @Override
            public int getBatchSize() {
                return rows.size();
            }
        });
    }
}
