import { useState, useEffect } from "react";
import { SecureStoreUnencrypted } from "@/utils/SecureStorage";

const BIO_REMINDER_COUNT_KEY = "bio_reminder_count";
const BIO_REMINDER_DISABLED_KEY = "bio_reminder_disabled";

export const useBioReminder = (userBio: string | null | undefined) => {
    const [showBioReminder, setShowBioReminder] = useState(false);
    const [reminderCount, setReminderCount] = useState(0);
    const [isDisabled, setIsDisabled] = useState(false);

    useEffect(() => {
        const checkBioReminder = () => {
            const count = SecureStoreUnencrypted.getNumber(
                BIO_REMINDER_COUNT_KEY,
            );
            const disabled =
                SecureStoreUnencrypted.getItem(BIO_REMINDER_DISABLED_KEY) ===
                "true";

            setReminderCount(count);
            setIsDisabled(disabled);

            if (!disabled && userBio?.trim() === "" && count < 3) {
                setShowBioReminder(true);
            }
        };

        checkBioReminder();
    }, [userBio]);

    const handleReminderClose = () => {
        const newCount = reminderCount + 1;
        SecureStoreUnencrypted.setNumber(BIO_REMINDER_COUNT_KEY, newCount);
        setReminderCount(newCount);
        setShowBioReminder(false);
    };

    const handleReminderComplete = () => {
        setShowBioReminder(false);
    };

    const handleReminderDisable = () => {
        SecureStoreUnencrypted.saveItem(BIO_REMINDER_DISABLED_KEY, "true");
        setIsDisabled(true);
        setShowBioReminder(false);
    };

    return {
        showBioReminder,
        reminderCount,
        isDisabled,
        handleReminderClose,
        handleReminderComplete,
        handleReminderDisable,
    };
};
