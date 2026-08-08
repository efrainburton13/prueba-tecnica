package com.pty.social.common.error;

public class DomainException extends RuntimeException {
    private final ErrorType type;

    public DomainException(ErrorType type, String message) {
        super(message);
        this.type = type;
    }

    public ErrorType type() { return type; }

    public static DomainException notFound(String message) { return new DomainException(ErrorType.NOT_FOUND, message); }
    public static DomainException businessRule(String message) { return new DomainException(ErrorType.BUSINESS_RULE, message); }
    public static DomainException conflict(String message) { return new DomainException(ErrorType.CONFLICT, message); }
    public static DomainException forbidden(String message) { return new DomainException(ErrorType.FORBIDDEN, message); }
    public static DomainException validation(String message) { return new DomainException(ErrorType.VALIDATION, message); }
}
