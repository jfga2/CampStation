package com.juanfer.campings_api.service;

import com.juanfer.campings_api.dto.request.StayRequest;
import com.juanfer.campings_api.dto.response.StayDto;
import com.juanfer.campings_api.model.AccommodationType;
import com.juanfer.campings_api.model.Camping;
import com.juanfer.campings_api.model.Stay;
import com.juanfer.campings_api.model.User;
import com.juanfer.campings_api.model.enums.BookingMode;
import com.juanfer.campings_api.model.enums.LinkMethod;
import com.juanfer.campings_api.model.enums.StayStatus;
import com.juanfer.campings_api.repository.CampingRepository;
import com.juanfer.campings_api.repository.StayRepository;
import com.juanfer.campings_api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Lógica de las estancias de los campistas: consulta del histórico propio,
 * reserva directa de una estancia y cancelación de la misma.
 *
 * Una reserva creada desde la app nace en estado {@link StayStatus#PENDING}
 * (estancia futura confirmada) y solo es posible en campings cuyo modo de
 * reserva sea {@link BookingMode#DIRECT}.
 */
@Service
public class StayService {

    @Autowired
    private StayRepository stayRepository;

    @Autowired
    private CampingRepository campingRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<StayDto> getCamperStays(Long userId) {
        return stayRepository.findByCamperUserId(userId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public StayDto getStayDetail(Long stayId, Long userId) {
        return stayRepository.findById(stayId)
                .filter(stay -> stay.getCamperUser().getId().equals(userId))
                .map(this::toDto)
                .orElseThrow(() -> new RuntimeException("Estancia no encontrada o sin acceso"));
    }

    /**
     * Reserva una estancia para el campista autenticado. Valida que el camping
     * acepte reservas directas, que el alojamiento elegido le pertenezca, que
     * las fechas sean coherentes y que el campista no tenga ya otra estancia
     * solapada en ese mismo camping.
     */
    @Transactional
    public StayDto createStay(Long userId, StayRequest request) {
        Camping camping = campingRepository.findById(request.getCampingId())
                .orElseThrow(() -> new RuntimeException("Camping no encontrado"));

        if (!camping.isActive()) {
            throw new RuntimeException("Este camping no está disponible");
        }

        BookingMode bookingMode = camping.getBookingConfig() != null
                ? camping.getBookingConfig().getBookingMode() : null;
        if (bookingMode != BookingMode.DIRECT) {
            throw new RuntimeException("Este camping no admite reservas directas desde la app");
        }

        AccommodationType accommodationType = camping.getAccommodationTypes().stream()
                .filter(at -> at.getId().equals(request.getAccommodationTypeId()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException(
                        "El tipo de alojamiento no pertenece a este camping"));

        LocalDate checkIn = request.getCheckInDate();
        LocalDate checkOut = request.getCheckOutDate();
        if (checkIn.isBefore(LocalDate.now())) {
            throw new RuntimeException("La fecha de entrada no puede estar en el pasado");
        }
        if (!checkOut.isAfter(checkIn)) {
            throw new RuntimeException("La fecha de salida debe ser posterior a la de entrada");
        }

        boolean overlaps = stayRepository.findByCamperUserId(userId).stream()
                .filter(s -> s.getCamping().getId().equals(camping.getId()))
                .filter(s -> s.getStatus() != StayStatus.CANCELLED)
                .anyMatch(s -> datesOverlap(checkIn, checkOut, s.getCheckInDate(), s.getCheckOutDate()));
        if (overlaps) {
            throw new RuntimeException("Ya tienes una estancia reservada en este camping en esas fechas");
        }

        User camper = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        Stay stay = Stay.builder()
                .camping(camping)
                .camperUser(camper)
                .accommodationType(accommodationType)
                .checkInDate(checkIn)
                .checkOutDate(checkOut)
                .adultsCount(request.getAdultsCount())
                .childrenCount(request.getChildrenCount())
                .status(StayStatus.PENDING)
                .linkedByMethod(LinkMethod.APP)
                .notes(request.getNotes())
                .build();

        return toDto(stayRepository.save(stay));
    }

    /** Cancela una estancia futura del campista. No se pueden cancelar estancias finalizadas. */
    @Transactional
    public void cancelStay(Long userId, Long stayId) {
        Stay stay = stayRepository.findById(stayId)
                .filter(s -> s.getCamperUser().getId().equals(userId))
                .orElseThrow(() -> new RuntimeException("Estancia no encontrada o sin acceso"));

        if (stay.getStatus() == StayStatus.CANCELLED) {
            throw new RuntimeException("La estancia ya está cancelada");
        }
        if (stay.getStatus() == StayStatus.FINISHED) {
            throw new RuntimeException("No se puede cancelar una estancia ya finalizada");
        }

        stay.setStatus(StayStatus.CANCELLED);
        stayRepository.save(stay);
    }

    /** Dos rangos [inicio, fin) se solapan si cada uno empieza antes de que el otro termine. */
    private boolean datesOverlap(LocalDate startA, LocalDate endA, LocalDate startB, LocalDate endB) {
        LocalDate effectiveEndB = endB != null ? endB : startB;
        return startA.isBefore(effectiveEndB) && startB.isBefore(endA);
    }

    private StayDto toDto(Stay stay) {
        AccommodationType accommodation = stay.getAccommodationType();
        return StayDto.builder()
                .id(stay.getId())
                .campingId(stay.getCamping().getId())
                .campingName(stay.getCamping().getName())
                .accommodationTypeId(accommodation != null ? accommodation.getId() : null)
                .accommodationTypeLabel(accommodation != null ? accommodation.getLabel() : null)
                .checkInDate(stay.getCheckInDate())
                .checkOutDate(stay.getCheckOutDate())
                .adultsCount(stay.getAdultsCount())
                .childrenCount(stay.getChildrenCount())
                .status(stay.getStatus().name())
                .notes(stay.getNotes())
                .createdAt(stay.getCreatedAt())
                .build();
    }
}
