package com.juanfer.campings_api.service;

import com.juanfer.campings_api.dto.request.ServiceReservationRequest;
import com.juanfer.campings_api.dto.response.ServiceReservationDto;
import com.juanfer.campings_api.model.CampingService;
import com.juanfer.campings_api.model.ServiceReservation;
import com.juanfer.campings_api.model.Stay;
import com.juanfer.campings_api.model.User;
import com.juanfer.campings_api.model.enums.ReservationStatus;
import com.juanfer.campings_api.repository.CampingServiceRepository;
import com.juanfer.campings_api.repository.ServiceReservationRepository;
import com.juanfer.campings_api.repository.StayRepository;
import com.juanfer.campings_api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ServiceReservationService {

    @Autowired
    private ServiceReservationRepository reservationRepository;

    @Autowired
    private CampingServiceRepository campingServiceRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StayRepository stayRepository;

    @Transactional(readOnly = true)
    public List<ServiceReservationDto> getCamperReservations(Long userId) {
        return reservationRepository.findByCamperUserId(userId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ServiceReservationDto createReservation(Long userId, ServiceReservationRequest request) {
        CampingService campingService = campingServiceRepository.findById(request.getCampingServiceId())
                .orElseThrow(() -> new RuntimeException("Servicio no encontrado"));

        if (!campingService.isActive()) {
            throw new RuntimeException("Este servicio no está activo");
        }

        if (!campingService.isReservableFromApp()) {
            throw new RuntimeException("Este servicio no se puede reservar desde la app");
        }

        User camper = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        Stay stay = null;
        if (request.getStayId() != null) {
            stay = stayRepository.findById(request.getStayId())
                    .filter(s -> s.getCamperUser().getId().equals(userId))
                    .orElseThrow(() -> new RuntimeException("Estancia no encontrada o sin acceso"));
        }

        ServiceReservation reservation = ServiceReservation.builder()
                .campingService(campingService)
                .camperUser(camper)
                .stay(stay)
                .requestedDatetime(request.getRequestedDatetime())
                .adultsCount(request.getAdultsCount())
                .childrenCount(request.getChildrenCount())
                .message(request.getMessage())
                .status(ReservationStatus.REQUESTED)
                .build();

        reservationRepository.save(reservation);
        return toDto(reservation);
    }

    @Transactional
    public void cancelReservation(Long userId, Long reservationId) {
        ServiceReservation reservation = reservationRepository.findById(reservationId)
                .filter(r -> r.getCamperUser().getId().equals(userId))
                .orElseThrow(() -> new RuntimeException("Reserva no encontrada o sin acceso"));

        if (reservation.getStatus() == ReservationStatus.CANCELLED) {
            throw new RuntimeException("La reserva ya está cancelada");
        }

        if (reservation.getStatus() == ReservationStatus.REJECTED) {
            throw new RuntimeException("No se puede cancelar una reserva rechazada");
        }

        reservation.setStatus(ReservationStatus.CANCELLED);
        reservationRepository.save(reservation);
    }

    private ServiceReservationDto toDto(ServiceReservation reservation) {
        return ServiceReservationDto.builder()
                .id(reservation.getId())
                .campingServiceId(reservation.getCampingService().getId())
                .serviceName(reservation.getCampingService().getServiceCatalog().getName())
                .serviceIcon(reservation.getCampingService().getServiceCatalog().getIcon())
                .campingName(reservation.getCampingService().getCamping().getName())
                .stayId(reservation.getStay() != null ? reservation.getStay().getId() : null)
                .requestedDatetime(reservation.getRequestedDatetime())
                .adultsCount(reservation.getAdultsCount())
                .childrenCount(reservation.getChildrenCount())
                .message(reservation.getMessage())
                .status(reservation.getStatus().name())
                .createdAt(reservation.getCreatedAt())
                .build();
    }
}
