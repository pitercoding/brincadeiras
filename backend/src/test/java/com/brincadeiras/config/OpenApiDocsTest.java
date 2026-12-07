package com.brincadeiras.config;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The generated OpenAPI document describes the API and stays publicly readable. */
@SpringBootTest(properties = {
        "spring.mongodb.uri=mongodb://localhost:27017/brincadeiras-test",
        "spring.mongodb.database=brincadeiras-test",
        "openai.api.key=test-key",
        "app.admin-key=test-admin-key"
})
@AutoConfigureMockMvc
class OpenApiDocsTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void documentsTheActivityEndpoints() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("Brincadeiras API"))
                .andExpect(jsonPath("$.paths['/activities'].get").exists())
                .andExpect(jsonPath("$.paths['/activities'].post").exists())
                .andExpect(jsonPath("$.paths['/activities/{id}'].get").exists())
                .andExpect(jsonPath("$.paths['/activities/generate'].post").exists());
    }

    @Test
    void marksUpdateAndDeleteAsNeedingTheAdminKey() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.components.securitySchemes.adminKey.name").value("X-Admin-Key"))
                .andExpect(jsonPath("$.components.securitySchemes.adminKey.in").value("header"))
                .andExpect(jsonPath("$.paths['/activities/{id}'].put.security[0].adminKey").exists())
                .andExpect(jsonPath("$.paths['/activities/{id}'].delete.security[0].adminKey").exists());
    }

    @Test
    void servesTheSwaggerUi() throws Exception {
        mockMvc.perform(get("/swagger-ui/index.html"))
                .andExpect(status().isOk());
    }
}
