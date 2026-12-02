package com.blockpick.trend.domain;

import java.io.Serializable;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Embeddable
@Getter
@EqualsAndHashCode
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class AlleyTrendId implements Serializable {

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 5)
    private String quarter;

    @Column(length = 10)
    private String categoryCode;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 7)
    private String alleyCode;
}
