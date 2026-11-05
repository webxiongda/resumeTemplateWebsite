package com.portfolio.controller;

import com.portfolio.dto.GuestbookEntryDTO;
import com.portfolio.service.GuestbookService;
import com.portfolio.service.VisitorService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 接口契约测试：Java 后端的响应结构必须与前端（及 Next.js 实现）完全一致，
 * 否则 USE_JAVA_BACKEND=true 时前端读不到 ok / entries / count。
 */
@WebMvcTest({GuestbookController.class, VisitorController.class})
@TestPropertySource(properties = "admin.api-key=test-admin-key")
class ApiContractTest {

    @Autowired
    private MockMvc mvc;

    @MockBean
    private GuestbookService guestbookService;

    @MockBean
    private VisitorService visitorService;

    @Test
    void guestbookListUsesOkAndEntriesEnvelope() throws Exception {
        when(guestbookService.getApprovedEntries()).thenReturn(List.of(
                new GuestbookEntryDTO("id-1", "张三", "你好", LocalDateTime.of(2026, 1, 1, 10, 0))));

        mvc.perform(get("/api/guestbook"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(true))
                .andExpect(jsonPath("$.entries[0].id").value("id-1"))
                .andExpect(jsonPath("$.entries[0].message").value("你好"));
    }

    @Test
    void guestbookCreateReportsPendingAndHidesContent() throws Exception {
        when(guestbookService.createEntry(any())).thenReturn(
                new GuestbookEntryDTO("id-2", "李四", "hi", LocalDateTime.now()));

        mvc.perform(post("/api/guestbook")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"李四\",\"message\":\"hi\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ok").value(true))
                .andExpect(jsonPath("$.pending").value(true));
    }

    @Test
    void guestbookModerationRequiresAdminKey() throws Exception {
        mvc.perform(patch("/api/guestbook")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"x\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.ok").value(false));

        mvc.perform(patch("/api/guestbook")
                        .header("x-admin-key", "wrong")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"x\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void guestbookModerationApprovesWithAdminKey() throws Exception {
        when(guestbookService.approveEntry(eq("id-3"))).thenReturn(
                new GuestbookEntryDTO("id-3", "王五", "ok", LocalDateTime.now()));

        mvc.perform(patch("/api/guestbook")
                        .header("x-admin-key", "test-admin-key")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"id-3\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(true))
                .andExpect(jsonPath("$.entry.id").value("id-3"));
    }

    @Test
    void visitorEndpointsUseOkAndCountEnvelope() throws Exception {
        when(visitorService.incrementAndGet()).thenReturn(7);
        when(visitorService.getCount()).thenReturn(7);

        mvc.perform(post("/api/visitors"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(true))
                .andExpect(jsonPath("$.count").value(7));

        mvc.perform(get("/api/visitors"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(7));
    }
}
