package com.brincadeiras.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Simple in-memory sliding-window rate limiter (per key, e.g. client IP).
 * Good enough for a single-instance deployment; state is lost on restart.
 */
@Component
public class RateLimiter {

    private final int maxRequests;
    private final long windowMillis;
    private final Clock clock;
    private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    @Autowired
    public RateLimiter(@Value("${app.ai.rate-limit.max-requests:5}") int maxRequests,
                       @Value("${app.ai.rate-limit.window-seconds:600}") long windowSeconds) {
        this(maxRequests, windowSeconds, Clock.systemUTC());
    }

    RateLimiter(int maxRequests, long windowSeconds, Clock clock) {
        this.maxRequests = maxRequests;
        this.windowMillis = windowSeconds * 1000;
        this.clock = clock;
    }

    /** Returns true and records the hit if the key is under the limit. */
    public boolean tryAcquire(String key) {
        long now = clock.millis();
        evictStaleKeys(now);
        Deque<Long> window = hits.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (window) {
            while (!window.isEmpty() && now - window.peekFirst() >= windowMillis) {
                window.pollFirst();
            }
            if (window.size() >= maxRequests) {
                return false;
            }
            window.addLast(now);
            return true;
        }
    }

    public long retryAfterSeconds() {
        return windowMillis / 1000;
    }

    private void evictStaleKeys(long now) {
        // Keeps memory bounded: drop keys whose newest hit is outside the window.
        if (hits.size() < 1000) {
            return;
        }
        hits.entrySet().removeIf(e -> {
            synchronized (e.getValue()) {
                Long last = e.getValue().peekLast();
                return last == null || now - last >= windowMillis;
            }
        });
    }
}
