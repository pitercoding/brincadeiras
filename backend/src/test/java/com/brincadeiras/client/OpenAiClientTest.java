package com.brincadeiras.client;

import com.brincadeiras.exception.AiServiceException;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class OpenAiClientTest {

    private HttpServer server;
    private String baseUrl;
    private final AtomicReference<String> receivedBody = new AtomicReference<>();
    private final AtomicReference<String> receivedAuth = new AtomicReference<>();

    @BeforeEach
    void startServer() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        baseUrl = "http://127.0.0.1:" + server.getAddress().getPort();
    }

    @AfterEach
    void stopServer() {
        server.stop(0);
    }

    private void respond(int status, String body) {
        server.createContext("/chat/completions", exchange -> {
            receivedBody.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            receivedAuth.set(exchange.getRequestHeaders().getFirst("Authorization"));
            byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(status, bytes.length);
            exchange.getResponseBody().write(bytes);
            exchange.close();
        });
        server.start();
    }

    @Test
    void sendsExpectedRequestAndReturnsTrimmedAnswer() {
        respond(200, """
                {"id":"x","choices":[{"index":0,"finish_reason":"stop",
                 "message":{"role":"assistant","content":"  hello  "}}],"usage":{"total_tokens":5}}""");

        String answer = new OpenAiClient(baseUrl, "test-key", "test-model").generateJson("hi");

        assertEquals("hello", answer);
        assertEquals("Bearer test-key", receivedAuth.get());
        assertTrue(receivedBody.get().contains("\"model\":\"test-model\""));
        assertTrue(receivedBody.get().contains("\"max_tokens\":600"));
        assertTrue(receivedBody.get().contains("\"response_format\":{\"type\":\"json_object\"}"));
        assertTrue(receivedBody.get().contains("\"role\":\"user\""));
        assertTrue(receivedBody.get().contains("\"content\":\"hi\""));
    }

    @Test
    void mapsHttpErrorsToAiServiceException() {
        respond(429, "{\"error\":{\"message\":\"rate limited\"}}");

        OpenAiClient client = new OpenAiClient(baseUrl, "test-key", "test-model");

        assertThrows(AiServiceException.class, () -> client.generateJson("hi"));
    }

    @Test
    void rejectsEmptyChoices() {
        respond(200, "{\"choices\":[]}");

        OpenAiClient client = new OpenAiClient(baseUrl, "test-key", "test-model");

        assertThrows(AiServiceException.class, () -> client.generateJson("hi"));
    }

    @Test
    void rejectsAnswerCutOffByTokenLimit() {
        respond(200, """
                {"choices":[{"finish_reason":"length","message":{"role":"assistant","content":"{\\"title\\":"}}]}""");

        OpenAiClient client = new OpenAiClient(baseUrl, "test-key", "test-model");

        assertThrows(AiServiceException.class, () -> client.generateJson("hi"));
    }

    @Test
    void failsWithoutApiKey() {
        OpenAiClient client = new OpenAiClient(baseUrl, "", "test-model");

        assertThrows(AiServiceException.class, () -> client.generateJson("hi"));
    }
}
