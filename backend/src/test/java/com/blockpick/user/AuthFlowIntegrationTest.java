package com.blockpick.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.UriComponentsBuilder;

import com.blockpick.user.service.ResetLinkSender;

@SpringBootTest(properties = {"rone.import-on-startup=false", "trend.import-on-startup=false",
        "tour.import-on-startup=false"})
@AutoConfigureMockMvc
@Transactional
class AuthFlowIntegrationTest {

    private static final String EMAIL = "flow-test@example.com";
    private static final String PASSWORD = "password123";
    private static final String ALLEY_CODE = "3110562";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ResetLinkSender resetLinkSender;

    @Test
    @DisplayName("로그인하지 않으면 /api/me는 401 JSON, CSRF 토큰 없는 POST는 403")
    void guardsProtectedAndUnsafeRequests() throws Exception {
        mockMvc.perform(get("/api/me/profile"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("로그인이 필요해요"));
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(loginBody(PASSWORD)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("가입하면 바로 로그인되고, 세션으로 프로필·저장 골목을 쓰고, 로그아웃하면 막힘")
    void signUpUseAndLogOut() throws Exception {
        MockHttpSession session = signUp();

        mockMvc.perform(get("/api/auth/session").session(session))
                .andExpect(jsonPath("$.user.email").value(EMAIL));
        mockMvc.perform(get("/api/me/profile").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stage").value("PREPARING"))
                .andExpect(jsonPath("$.recommendationCount").value(0));
        mockMvc.perform(put("/api/me/saved-alleys/" + ALLEY_CODE).session(session).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"score\":87,\"scoreBasis\":\"CONDITIONS\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score").value(87));
        mockMvc.perform(get("/api/me/saved-alleys").session(session))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].alleyId").value(ALLEY_CODE));

        mockMvc.perform(post("/api/auth/logout").session(session).with(csrf()))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/me/profile").session(session))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("같은 이메일로 다시 가입하면 409, 비밀번호가 틀리면 401")
    void duplicateEmailAndWrongPassword() throws Exception {
        signUp();

        mockMvc.perform(post("/api/auth/signup").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(signUpBody("Flow-Test@Example.com")))
                .andExpect(status().isConflict());
        mockMvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody("wrong-password")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("이메일 또는 비밀번호가 맞지 않아요"));
    }

    @Test
    @DisplayName("재설정 링크는 한 번만 쓸 수 있고, 바꾼 비밀번호로 로그인됨")
    void passwordResetIsSingleUse() throws Exception {
        signUp();
        mockMvc.perform(post("/api/auth/password-reset").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + EMAIL + "\"}"))
                .andExpect(status().isAccepted());
        ArgumentCaptor<String> link = ArgumentCaptor.forClass(String.class);
        verify(resetLinkSender).send(eq(EMAIL), link.capture());
        String token = UriComponentsBuilder.fromUriString(link.getValue()).build().getQueryParams()
                .getFirst("token");
        assertThat(token).isNotBlank();

        mockMvc.perform(get("/api/auth/password-reset/" + token))
                .andExpect(jsonPath("$.email").value(EMAIL));
        mockMvc.perform(post("/api/auth/password-reset/" + token).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"password\":\"newpassword1\"}"))
                .andExpect(status().isNoContent());
        mockMvc.perform(post("/api/auth/password-reset/" + token).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"password\":\"another-one\"}"))
                .andExpect(status().isGone());
        mockMvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody("newpassword1")))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("탈퇴하면 세션이 끝나고 같은 이메일로 다시 가입할 수 있음")
    void deleteAccount() throws Exception {
        MockHttpSession session = signUp();

        mockMvc.perform(delete("/api/me").session(session).with(csrf()))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/auth/email-availability").param("email", EMAIL))
                .andExpect(jsonPath("$.available").value(true));
    }

    private MockHttpSession signUp() throws Exception {
        return (MockHttpSession) mockMvc.perform(post("/api/auth/signup").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content(signUpBody(EMAIL)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value(EMAIL))
                .andReturn().getRequest().getSession(false);
    }

    private String signUpBody(String email) {
        return """
                {"email":"%s","password":"%s","nickname":"테스트",
                 "agreements":{"service":true,"privacy":true,"age":true,"location":false,"marketing":true}}
                """.formatted(email, PASSWORD);
    }

    private String loginBody(String password) {
        return "{\"email\":\"" + EMAIL + "\",\"password\":\"" + password + "\"}";
    }
}
