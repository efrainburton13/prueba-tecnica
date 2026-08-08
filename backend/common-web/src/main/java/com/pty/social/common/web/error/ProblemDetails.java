package com.pty.social.common.web.error;

import com.pty.social.common.error.ErrorType;
import org.slf4j.MDC;
import org.springframework.http.ProblemDetail;

public final class ProblemDetails {
    private ProblemDetails() { }

    public static ProblemDetail of(ErrorType type, String detail) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                org.springframework.http.HttpStatusCode.valueOf(type.status()), detail);
        problem.setType(type.uri());
        problem.setTitle(type.title());
        String traceId = MDC.get("traceId");
        if (traceId != null) {
            problem.setProperty("traceId", traceId);
        }
        return problem;
    }
}
