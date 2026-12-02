package com.blockpick.rent.domain;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** R-ONE 상권 → 행정동 수동 매핑 */
@Entity
@Table(name = "rone_region_dong")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RoneRegionDong {

    @EmbeddedId
    private RoneRegionDongId id;

    @Column(nullable = false, length = 20)
    private String dongName;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(nullable = false, length = 1)
    private String confidence;

    public RoneRegionDong(int roneRegionCode, String dongCode, String dongName, String confidence) {
        this.id = new RoneRegionDongId(roneRegionCode, dongCode);
        this.dongName = dongName;
        this.confidence = confidence;
    }

    public int getRoneRegionCode() {
        return id.getRoneRegionCode();
    }

    public String getDongCode() {
        return id.getDongCode();
    }
}
