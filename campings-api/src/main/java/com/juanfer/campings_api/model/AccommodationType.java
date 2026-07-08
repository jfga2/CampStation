package com.juanfer.campings_api.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "accommodation_types",
       uniqueConstraints = @UniqueConstraint(columnNames = {"camping_id", "label"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccommodationType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camping_id", nullable = false)
    private Camping camping;

    @NotBlank
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String label; // e.g. "Parcela", "Bungalow", "Tienda premontada", "Glamping"

    @Column(name = "min_price", precision = 10, scale = 2)
    private BigDecimal minPrice;

    @Min(0)
    private Integer quantity;
}
