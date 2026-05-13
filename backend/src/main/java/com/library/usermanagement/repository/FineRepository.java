package com.library.usermanagement.repository;

import com.library.usermanagement.model.Fine;
import com.library.usermanagement.model.FineStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FineRepository extends JpaRepository<Fine, Long> {

    List<Fine> findByUserId(Long userId);

    List<Fine> findByUserIdAndFineStatus(Long userId, FineStatus fineStatus);

    Optional<Fine> findByBorrowRecordId(Long borrowRecordId);
}