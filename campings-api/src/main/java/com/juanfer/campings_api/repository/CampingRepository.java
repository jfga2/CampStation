package com.juanfer.campings_api.repository;

import com.juanfer.campings_api.model.Camping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CampingRepository extends JpaRepository<Camping, Long>,
        JpaSpecificationExecutor<Camping> {
    List<Camping> findByIsActiveTrue();
}
