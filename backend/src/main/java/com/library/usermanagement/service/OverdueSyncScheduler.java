package com.library.usermanagement.service;

import com.library.usermanagement.model.*;
import com.library.usermanagement.repository.BorrowRecordRepository;
import com.library.usermanagement.repository.FineRepository;
import com.library.usermanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.util.List;

@Component
public class OverdueSyncScheduler {

    @Autowired private BorrowRecordRepository borrowRecordRepository;
    @Autowired private FineRepository fineRepository;
    @Autowired private UserRepository userRepository;

    /** Runs on startup so overdue fines are visible immediately after restart. */
    @PostConstruct
    public void runOnStartup() {
        recalculateOverdueDaily();
    }

    /** Runs every day at midnight. */
    @Scheduled(cron = "0 0 0 * * *")
    public void recalculateOverdueDaily() {
        List<BorrowRecord> active = borrowRecordRepository
                .findByBorrowStatusIn(List.of(BorrowStatus.BORROWED, BorrowStatus.OVERDUE));

        for (BorrowRecord record : active) {
            record.recalculateOverdue();
            borrowRecordRepository.save(record);

            if (record.getOverdueDays() > 0) {
                upsertOverdueFine(record);
            }
        }

        userRepository.findAll().forEach(user -> {
            List<Fine> pending = fineRepository.findByUserIdAndFineStatus(user.getId(), FineStatus.PENDING);
            double total = pending.stream().mapToDouble(Fine::getAmount).sum();
            if (user.getFineAmount() == null || Double.compare(total, user.getFineAmount()) != 0) {
                user.setFineAmount(total);
                userRepository.save(user);
            }
        });

        System.out.println("[OverdueSyncScheduler] Processed " + active.size() + " borrow records.");
    }

    private void upsertOverdueFine(BorrowRecord record) {
        Fine fine = fineRepository.findByBorrowRecordId(record.getId()).orElseGet(Fine::new);

        // Don't overwrite a fine already resolved or replaced by admin
        if (fine.getId() != null &&
                (fine.getFineStatus() == FineStatus.PAID ||
                 fine.getFineStatus() == FineStatus.WAIVED)) {
            return;
        }

        fine.setUser(record.getUser());
        fine.setBorrowRecord(record);
        fine.setBook(record.getBook());
        fine.setFineType(FineType.OVERDUE);
        fine.setAmount(record.getOverdueAmount());
        fine.setReason(record.getBorrowStatus() == BorrowStatus.RETURNED
                ? "Book returned \u2014 fine pending payment"
                : "Overdue \u2014 book not yet returned");
        fine.setNote("Rs.100 per overdue day, capped at 90 days or book price. Overdue days: "
                + record.getOverdueDays());
        fine.setFineStatus(FineStatus.PENDING);
        fineRepository.save(fine);
    }
}
