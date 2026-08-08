package com.pty.social.common.web.observability;

import net.logstash.logback.argument.StructuredArguments;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

public class AuditLogger {
    private static final Logger log = LoggerFactory.getLogger("AUDIT");

    private final String serviceName;

    public AuditLogger(String serviceName) {
        this.serviceName = serviceName;
    }

    public void record(String action, String actorId, String resourceId, Map<String, Object> details) {
        Map<String, Object> event = new LinkedHashMap<>();
        event.put("service", serviceName);
        event.put("action", action);
        event.put("actorId", actorId);
        event.put("resourceId", resourceId);
        event.put("occurredAt", Instant.now().toString());
        if (details != null && !details.isEmpty()) {
            event.put("details", details);
        }
        log.info("audit", StructuredArguments.entries(event));
    }

    public void record(String action, String actorId, String resourceId) {
        record(action, actorId, resourceId, Map.of());
    }
}
