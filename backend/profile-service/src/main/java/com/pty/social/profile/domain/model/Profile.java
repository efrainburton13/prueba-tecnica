package com.pty.social.profile.domain.model;

import com.pty.social.common.error.DomainException;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.util.UUID;

@Entity
@Table(name = "profiles")
public class Profile {
    public static final int EDAD_MINIMA = 13;

    private static final int NOMBRE_MIN = 2;
    private static final int NOMBRE_MAX = 60;

    @Id
    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "username", nullable = false, length = 30)
    private String username;

    @Column(name = "first_name", nullable = false, length = NOMBRE_MAX)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = NOMBRE_MAX)
    private String lastName;

    @Column(name = "birth_date", nullable = false)
    private LocalDate birthDate;

    @Column(name = "alias", nullable = false, unique = true, length = 20)
    private String alias;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    protected Profile() {  }

    private Profile(UUID userId, String username, String firstName, String lastName,
                    LocalDate birthDate, Alias alias, Instant now) {
        this.userId = userId;
        this.username = username;
        this.firstName = firstName;
        this.lastName = lastName;
        this.birthDate = birthDate;
        this.alias = alias.value();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public static Profile create(UUID userId, String username, String firstName, String lastName,
                                 LocalDate birthDate, Alias alias) {
        if (userId == null) throw DomainException.validation("El identificador de usuario es obligatorio");
        if (username == null || username.isBlank()) throw DomainException.validation("El nombre de usuario es obligatorio");
        if (alias == null) throw DomainException.validation("El alias es obligatorio");

        return new Profile(userId, username.trim().toLowerCase(),
                validarNombre(firstName, "Los nombres"),
                validarNombre(lastName, "Los apellidos"),
                validarFechaNacimiento(birthDate),
                alias,
                Instant.now());
    }

    public int age() {
        return Period.between(birthDate, LocalDate.now()).getYears();
    }

    public void rename(String firstName, String lastName) {
        this.firstName = validarNombre(firstName, "Los nombres");
        this.lastName = validarNombre(lastName, "Los apellidos");
        this.updatedAt = Instant.now();
    }

    public void changeAlias(Alias nuevo) {
        if (nuevo == null) throw DomainException.validation("El alias es obligatorio");
        this.alias = nuevo.value();
        this.updatedAt = Instant.now();
    }

    private static String validarNombre(String valor, String etiqueta) {
        if (valor == null || valor.isBlank()) {
            throw DomainException.validation(etiqueta + " son obligatorios");
        }
        String recortado = valor.trim();
        if (recortado.length() < NOMBRE_MIN || recortado.length() > NOMBRE_MAX) {
            throw DomainException.validation(
                    etiqueta + " deben tener entre " + NOMBRE_MIN + " y " + NOMBRE_MAX + " caracteres");
        }
        return recortado;
    }

    private static LocalDate validarFechaNacimiento(LocalDate birthDate) {
        if (birthDate == null) {
            throw DomainException.validation("La fecha de nacimiento es obligatoria");
        }
        LocalDate hoy = LocalDate.now();
        if (birthDate.isAfter(hoy)) {
            throw DomainException.validation("La fecha de nacimiento no puede ser futura");
        }

        if (Period.between(birthDate, hoy).getYears() < EDAD_MINIMA) {
            throw DomainException.businessRule(
                    "El usuario debe tener al menos " + EDAD_MINIMA + " años para tener perfil");
        }
        return birthDate;
    }

    public UUID userId() { return userId; }
    public String username() { return username; }
    public String firstName() { return firstName; }
    public String lastName() { return lastName; }
    public LocalDate birthDate() { return birthDate; }
    public String alias() { return alias; }
    public Instant createdAt() { return createdAt; }
    public Instant updatedAt() { return updatedAt; }
}
