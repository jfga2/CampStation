package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.ServiceReservation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceReservationRepository extends JpaRepository<ServiceReservation, Long> {
    List<ServiceReservation> findByCamperUserId(Long camperUserId);
    List<ServiceReservation> findByCampingServiceId(Long campingServiceId);
    List<ServiceReservation> findByStayId(Long stayId);

    /** Todas las reservas de servicios de un camping (a través de camping_service). */
    List<ServiceReservation> findByCampingService_Camping_Id(Long campingId);

    Page<ServiceReservation> findByCampingService_Camping_Id(Long campingId, Pageable pageable);
}
