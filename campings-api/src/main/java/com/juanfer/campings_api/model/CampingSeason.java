package com.juanfer.campings_api.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.annotations.Check;

import java.time.LocalDate;

@Entity
@Table(name = "camping_seasons")
@Check(constraints = "end_date >= start_date")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CampingSeason {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camping_id", nullable = false)
    private Camping camping;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Size(max = 100)
    @Column(length = 100)
    private String label; // ej: "Temporada alta", "Semana Santa"
}
