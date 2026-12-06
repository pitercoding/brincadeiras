package com.brincadeiras.config;

import com.brincadeiras.client.OpenAiClient;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Guards against bean wiring mistakes (e.g. several constructors without
 * {@code @Autowired}) without needing MongoDB or an OpenAI key.
 */
@SpringJUnitConfig({RateLimiter.class, OpenAiClient.class})
@TestPropertySource(properties = {
        "app.ai.rate-limit.max-requests=1",
        "app.ai.rate-limit.window-seconds=60",
        "openai.api.key=test-key"
})
class BeanWiringTest {

    @Autowired
    private RateLimiter rateLimiter;

    @Autowired
    private OpenAiClient openAiClient;

    @Test
    void beansAreCreatedFromConfiguration() {
        assertNotNull(openAiClient);
        assertTrue(rateLimiter.tryAcquire("1.1.1.1"));
        assertTrue(!rateLimiter.tryAcquire("1.1.1.1"));
    }
}
