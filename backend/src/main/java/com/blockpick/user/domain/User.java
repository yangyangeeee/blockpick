package com.blockpick.user.domain;

import java.time.LocalDateTime;

import com.blockpick.alley.domain.BusinessCategory;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    @Column(length = 30)
    private String nickname;

    @Enumerated(EnumType.STRING)
    @Column(name = "preferred_category_code", length = 10)
    private BusinessCategory preferredCategory;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StartupStage startupStage;

    @Column(nullable = false)
    private boolean marketingAgreed;

    @Column(nullable = false)
    private boolean locationAgreed;

    @Column(nullable = false)
    private LocalDateTime termsAgreedAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false, insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    public static User signUp(String email, String passwordHash, String nickname, boolean marketingAgreed,
            boolean locationAgreed, LocalDateTime now) {
        User user = new User();
        user.email = email;
        user.passwordHash = passwordHash;
        user.nickname = nickname;
        user.startupStage = StartupStage.PREPARING;
        user.marketingAgreed = marketingAgreed;
        user.locationAgreed = locationAgreed;
        user.termsAgreedAt = now;
        user.createdAt = now;
        return user;
    }

    public void updateProfile(String nickname, BusinessCategory preferredCategory, StartupStage startupStage) {
        this.nickname = nickname;
        this.preferredCategory = preferredCategory;
        this.startupStage = startupStage;
    }

    public void updateSettings(boolean marketingAgreed, boolean locationAgreed) {
        this.marketingAgreed = marketingAgreed;
        this.locationAgreed = locationAgreed;
    }

    public void changePassword(String passwordHash) {
        this.passwordHash = passwordHash;
    }
}
