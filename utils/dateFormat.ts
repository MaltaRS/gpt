// utils/dateFormatters.ts
import {
  format,
  formatDistanceToNow,
  isThisYear,
  isToday,
  isYesterday,
  parseISO,
  differenceInDays,
  differenceInWeeks,
  differenceInMonths,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { useTranslation } from "react-i18next";

export const useDateFormatters = () => {
  const { t } = useTranslation();

  const getRelativeTime = (date: string) => {
    try {
      return formatDistanceToNow(parseISO(date), {
        addSuffix: true,
        locale: ptBR,
      });
    } catch (error) {
      console.error(t("dateFormat.errors.formatError"), error);
      return t("dateFormat.errors.invalidDate");
    }
  };

  const getFormattedDate = (date: string) => {
    try {
      return format(parseISO(date), "dd/MM/yyyy", { locale: ptBR });
    } catch (error) {
      console.error(t("dateFormat.errors.formatError"), error);
      return t("dateFormat.errors.invalidDate");
    }
  };

  const formatMessageTime = (dateString: string) => {
    try {
      const date = parseISO(dateString);

      if (isToday(date)) return format(date, "HH:mm", { locale: ptBR });
      if (isYesterday(date)) return t("dateFormat.yesterday");
      if (isThisYear(date)) return format(date, "dd/MM", { locale: ptBR });

      return format(date, "dd/MM/yyyy", { locale: ptBR });
    } catch (error) {
      console.error(t("dateFormat.errors.formatError"), error);
      return t("dateFormat.errors.invalidDate");
    }
  };

  const formatTime = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      return format(date, "HH:mm", { locale: ptBR });
    } catch (error) {
      console.error(t("dateFormat.errors.formatError"), error);
      return t("dateFormat.errors.invalidDate");
    }
  };

  const formatSuccessDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      return format(date, "dd 'de' MMMM, yyyy 'às' HH:mm", { locale: ptBR });
    } catch (error) {
      console.error(t("dateFormat.errors.successFormatError"), error);
      return t("dateFormat.errors.invalidDate");
    }
  };

  const formatLastAccess = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      const now = new Date();

      if (isToday(date)) {
        return `${t("dateFormat.today")} ${format(date, "HH:mm", { locale: ptBR })}`;
      }
      if (isYesterday(date)) {
        return `${t("dateFormat.yesterday")} ${format(date, "HH:mm", { locale: ptBR })}`;
      }

      const days = differenceInDays(now, date);
      const weeks = differenceInWeeks(now, date);
      const months = differenceInMonths(now, date);

      if (days < 7) {
        return `${t("dateFormat.timeAgo.prefix")} ${days} ${
          days === 1 ? t("dateFormat.timeAgo.day") : t("dateFormat.timeAgo.days")
        }`;
      }
      if (weeks < 4) {
        return `${t("dateFormat.timeAgo.prefix")} ${weeks} ${
          weeks === 1 ? t("dateFormat.timeAgo.week") : t("dateFormat.timeAgo.weeks")
        }`;
      }
      if (months < 12) {
        return `${t("dateFormat.timeAgo.prefix")} ${months} ${
          months === 1 ? t("dateFormat.timeAgo.month") : t("dateFormat.timeAgo.months")
        }`;
      }

      return format(date, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
    } catch (error) {
      console.error(t("dateFormat.errors.lastAccessFormatError"), error);
      return t("dateFormat.errors.invalidDate");
    }
  };

  return {
    getRelativeTime,
    getFormattedDate,
    formatMessageTime,
    formatTime,
    formatSuccessDate,
    formatLastAccess,
  };
};
// No final do arquivo dateFormatters.ts
export const formatSuccessDate = (dateString: string) => {
    try {
        const date = parseISO(dateString);
        return format(date, "dd 'de' MMMM, yyyy 'às' HH:mm", { locale: ptBR });
    } catch (error) {
        console.error("Erro ao formatar data de sucesso", error);
        return "Data inválida";
    }
};

