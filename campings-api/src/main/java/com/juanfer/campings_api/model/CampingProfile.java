package com.juanfer.campings_api.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "camping_profiles", uniqueConstraints = @UniqueConstraint(columnNames = { "user_id", "camping_id" }))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CampingProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camping_id", nullable = false)
    private Camping camping;

    @Column(name = "position_name")
    private String positionName;

    @Builder.Default
    @Column(name = "is_owner")
    private boolean isOwner = false;
}
