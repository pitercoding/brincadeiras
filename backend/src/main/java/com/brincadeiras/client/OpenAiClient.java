package com.brincadeiras.client;

import com.brincadeiras.exception.AiServiceException;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;

/** Minimal client for the OpenAI Chat Completions API. */
@Slf4j
@Component
public class OpenAiClient {

    private static final String BASE_URL = "https://api.openai.com/v1";
    private static final int MAX_TOKENS = 600;

    private final RestClient restClient;
    private final String apiKey;
    private final String model;

    @Autowired
    public OpenAiClient(@Value("${openai.api.key:}") String apiKey,
                        @Value("${openai.model:gpt-4.1-mini}") String model) {
        this(BASE_URL, apiKey, model);
    }

    OpenAiClient(String baseUrl, String apiKey, String model) {
        this.apiKey = apiKey;
        this.model = model;
        HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(30));
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(requestFactory)
                .build();
    }

    /**
     * Sends a single user prompt in JSON mode and returns the JSON text of the first answer.
     * The prompt itself must ask for JSON, as required by the OpenAI JSON mode.
     */
    public String generateJson(String prompt) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new AiServiceException("OpenAI API key is not configured", null);
        }
        log.info("Calling OpenAI with model {}", model);
        try {
            ChatResponse response = restClient.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .body(new ChatRequest(model, List.of(new Message("user", prompt)), 0.8, MAX_TOKENS,
                            new ResponseFormat("json_object")))
                    .retrieve()
                    .body(ChatResponse.class);

            if (response == null || response.choices() == null || response.choices().isEmpty()
                    || response.choices().get(0).message() == null
                    || response.choices().get(0).message().content() == null) {
                throw new AiServiceException("OpenAI returned an empty response", null);
            }
            Choice choice = response.choices().get(0);
            if ("length".equals(choice.finishReason())) {
                throw new AiServiceException("OpenAI answer was cut off (token limit reached)", null);
            }
            return choice.message().content().trim();
        } catch (AiServiceException e) {
            throw e;
        } catch (RuntimeException e) {
            log.error("OpenAI request failed: {}", e.getMessage());
            throw new AiServiceException("OpenAI request failed", e);
        }
    }

    record Message(String role, String content) {}

    record ChatRequest(String model,
                       List<Message> messages,
                       double temperature,
                       @JsonProperty("max_tokens") int maxTokens,
                       @JsonProperty("response_format") ResponseFormat responseFormat) {}

    record ResponseFormat(String type) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record ChatResponse(List<Choice> choices) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Choice(Message message, @JsonProperty("finish_reason") String finishReason) {}
}
