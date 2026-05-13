package com.library.usermanagement.repository;

import com.library.usermanagement.model.BorrowRecord;
import com.library.usermanagement.model.BorrowStatus;
import com.library.usermanagement.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BorrowRecordRepository extends JpaRepository<BorrowRecord, Long> {

    List<BorrowRecord> findByUser(User user);

    List<BorrowRecord> findByUserId(Long userId);

    Optional<BorrowRecord> findFirstByBookIsbnAndBorrowStatusIn(
            String isbn, List<BorrowStatus> statuses);

    List<BorrowRecord> findByBorrowStatusIn(List<BorrowStatus> statuses);
}