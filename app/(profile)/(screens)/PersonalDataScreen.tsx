import React, { useState, useMemo, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Platform, ScrollView, Alert, StyleSheet } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "burnt";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import MaskInput from "react-native-mask-input";
import { ConfigItem } from "@/components/tabs/config/ConfigItem";

import {
    VStack, Pressable, FormControl, FormControlLabel, HStack,
    Box, Text, Input as GluestackInput, InputField, Divider
} from "@/gluestackComponents";
import { Heading, Label, Paragraph,Title } from "@/components/typography";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { useAuth } from "@/Context/AuthProvider";
import { updateProfile } from "@/connection/auth/UserConnection"; // Importação da API

import { CalendarIcon, CheckCircle  } from "lucide-react-native";
import { Colors } from "@/constants/Colors";

// Seus ícones
import MaleIcon from "@/assets/icons/male.svg";
import FemaleIcon from "@/assets/icons/female.svg";
import TransMaleIcon from "@/assets/icons/trans_male.svg";
import TransFemaleIcon from "@/assets/icons/trans_female.svg";
import NonBinaryIcon from "@/assets/icons/non_binary.svg";
import HeIcon from "@/assets/icons/he.svg";
import SheIcon from "@/assets/icons/she.svg";

// --- Dicionários e Componente de Ícone ---
const GENDER_ICONS = {
    MALE: MaleIcon, FEMALE: FemaleIcon, TRANS_MALE: TransMaleIcon,
    TRANS_FEMALE: TransFemaleIcon, NON_BINARY: NonBinaryIcon,
};
const PRONOUN_ICONS = { HE: HeIcon, SHE: SheIcon };

const IconComponent = ({ type, value, color }: { type: "gender" | "pronoun"; value: string; color: string; }) => {
    const Icon = type === "gender" ? GENDER_ICONS[value as keyof typeof GENDER_ICONS] : PRONOUN_ICONS[value as keyof typeof PRONOUN_ICONS];
    return Icon ? <Icon width={20} height={20} color={color} /> : null;
};

// --- Componente de Cabeçalho ---
const EditProfileHeader = ({ onSave, onBack, isLoading, t }: {
    onSave: () => void;
    onBack: () => void;
    isLoading: boolean;
    t: (key: string) => string;
}) => (
        <HStack justifyContent="space-between" alignItems="center" mb="$6">
            <Pressable onPress={onBack}>
                <Paragraph color="$primaryDefault">{t("editProfile.back")}</Paragraph>
            </Pressable>
            <Text flex={1} textAlign="center" fontFamily="$Inter_500Medium" size="md" color="$gray800">
                {t("personalData.title")}
            </Text>
            <Pressable onPress={onSave} disabled={isLoading}>
                <Paragraph color={isLoading ? "$gray400" : "$primaryDefault"}>
                    {t("editProfile.save")}
                </Paragraph>
            </Pressable>
        </HStack>
);

const UserProfileForm = () => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const router = useRouter();
    const queryClient = useQueryClient();
    const scrollViewRef = useRef<ScrollView>(null);

    const profileSchema = useMemo(() => z.object({
        cpf: z.string().length(14, t("validation.cpfInvalid")).optional().or(z.literal("")),
        birthDate: z.string().length(10, t("validation.birthDateInvalid")).optional().or(z.literal("")),
        gender: z.string().optional(),
        pronoun: z.string().optional(),
    }), [t]);

    type ProfileFormData = z.infer<typeof profileSchema>;

    const { control, handleSubmit, formState: { errors, isDirty }, watch, setValue, trigger } = useForm<ProfileFormData>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            cpf: user?.cpf || "",
            birthDate: user?.dateOfBirth || "", 
            gender: user?.gender || undefined,
            pronoun: user?.pronoun || undefined,
        },
    });

    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
    const [isBackModalOpen, setIsBackModalOpen] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const selectedGender = watch("gender");

    const { mutate: updatePersonalData, isPending: isUpdatingProfile } = useMutation({
        mutationFn: updateProfile,
        onSuccess: () => {
            toast({
                title: t("personalData.successTitle"),
                preset: "done",
                message: t("personalData.alerts.success"),
            });
            queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
            router.back();
        },
        onError: (error: any) => {
            const errorMessage = error.response?.data?.message || "Unknown error";
            Alert.alert(t("personalData.errorTitle"), `${t("personalData.alerts.error")} ${errorMessage}`);
        },
    });

    const handleSave = (data: ProfileFormData) => {
        updatePersonalData({
            cpf: data.cpf,
            dateOfBirth: data.birthDate, 
            gender: data.gender,
            pronoun: data.pronoun,
        });
    };

    const handleBack = () => {
        if (isDirty) {
            setIsBackModalOpen(true);
        } else {
            router.back();
        }
    };

    useEffect(() => {
        if (selectedGender === "NON_BINARY") {
            setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 150);
        }
    }, [selectedGender]);

    const genderOptions = [
        { value: "MALE", label: t("genders.male") },
        { value: "FEMALE", label: t("genders.female") },
        { value: "TRANS_MALE", label: t("genders.transMale") },
        { value: "TRANS_FEMALE", label: t("genders.transFemale") },
        { value: "NON_BINARY", label: t("genders.nonBinary") },
    ];
    const pronounOptions = [
        { value: "HE", label: t("stepBirthAndGender.pronouns.he") },
        { value: "SHE", label: t("stepBirthAndGender.pronouns.she") },
    ];

    const onDateChange = (_event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === "ios");
        if (selectedDate) {
            const day = selectedDate.getDate().toString().padStart(2, "0");
            const month = (selectedDate.getMonth() + 1).toString().padStart(2, "0");
            const year = selectedDate.getFullYear();
            setValue("birthDate", `${day}/${month}/${year}`, { shouldDirty: true });
            trigger("birthDate");
        }
    };

    const parseDate = (dateString: string) => {
        if (!dateString || dateString.length < 10) return new Date();
        const [day, month, year] = dateString.split("/");
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    };

    return (
        <BaseContainer>
           
            <EditProfileHeader 
                onSave={async () => { if (await trigger()) setIsSaveModalOpen(true); }}
                onBack={handleBack}
                isLoading={isUpdatingProfile}
                t={t}
            />
            <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                <VStack gap="$4" >
                    <FormControl>
                        <FormControlLabel><Label>{t("personalData.form.fullName")}</Label></FormControlLabel>
                        <GluestackInput isDisabled>
                            <InputField value={user?.name || "Nome do Usuário"} />
                        </GluestackInput>
                    </FormControl>

                    <FormControl isInvalid={!!errors.cpf}>
                        <FormControlLabel><Label>{t("personalData.form.cpf")}</Label></FormControlLabel>
                        <Controller
                            control={control}
                            name="cpf"
                            render={({ field: { onChange, value } }) => (
                                <GluestackInput >
                                    <MaskInput
                                        style={styles.maskInput}
                                        value={value}
                                        onChangeText={(masked) => onChange(masked)}
                                        mask={[/\d/,/\d/,/\d/,'.',/\d/,/\d/,/\d/,'.',/\d/,/\d/,/\d/,'-',/\d/,/\d/]}
                                        placeholder="000.000.000-00"
                                        keyboardType="numeric"
                                    />
                                </GluestackInput>
                            )}
                        />
                        {errors.cpf && <Text color="$negative" fontSize="$sm" mt="$1">{errors.cpf.message}</Text>}
                    </FormControl>

                    <FormControl isInvalid={!!errors.birthDate}>
                        <FormControlLabel><Label>{t("stepBirthAndGender.birthDateTitle")}</Label></FormControlLabel>
                        <Controller
                            control={control}
                            name="birthDate"
                            render={({ field: { onChange, value } }) => (
                                <GluestackInput >
                                    <MaskInput
                                        style={styles.maskInput}
                                        value={value}
                                        onChangeText={(masked) => onChange(masked)}
                                        mask={[/\d/,/\d/,'/',/\d/,/\d/,'/',/\d/,/\d/,/\d/,/\d/]}
                                        placeholder="DD/MM/AAAA"
                                        keyboardType="numeric"
                                    />
                                    <Pressable onPress={() => setShowDatePicker(true)} style={styles.calendarIcon}>
                                        <CalendarIcon size={20} color="gray" />
                                    </Pressable>
                                </GluestackInput>
                            )}
                        />
                        {errors.birthDate && <Text color="$negative" fontSize="$sm" mt="$1">{errors.birthDate.message}</Text>}
                    </FormControl>

                    <FormControl isInvalid={!!errors.gender}>
                        <FormControlLabel><Label>{t("stepBirthAndGender.genderTitle")}</Label></FormControlLabel>
                        <Controller
                            control={control}
                            name="gender"
                            render={({ field: { onChange, value } }) => (
                                <VStack>
                                    {genderOptions.map((option) => (
                                        <Pressable key={option.value} onPress={() => onChange(option.value)} py="$3">
                                            <HStack justifyContent="space-between" alignItems="center">
                                                <HStack alignItems="center" gap="$3">
                                                    <Box w={36} h={36} borderRadius="$full" alignItems="center" justifyContent="center"
                                                        bgColor={
                                                            ["MALE", "TRANS_MALE"].includes(option.value) ? "$primaryLight" :
                                                            ["FEMALE", "TRANS_FEMALE"].includes(option.value) ? "$pink100" : "$gray100"
                                                        }>
                                                        <IconComponent type="gender" value={option.value}
                                                            color={
                                                                ["MALE", "TRANS_MALE"].includes(option.value) ? Colors.primaryDefault :
                                                                ["FEMALE", "TRANS_FEMALE"].includes(option.value) ? Colors.pink400 : Colors.gray700
                                                            }
                                                        />
                                                    </Box>
                                                    <Paragraph size="md">{option.label}</Paragraph>
                                                </HStack>
                                                <Box w="$5" h="$5" borderRadius="$full" borderWidth={2}
                                                    borderColor={value === option.value ? "$primaryDefault" : "$gray300"}
                                                    bg={value === option.value ? "$primaryDefault" : "transparent"}
                                                    alignItems="center" justifyContent="center">
                                                    {value === option.value && <Text color="white" size="xs">✓</Text>}
                                                </Box>
                                            </HStack>
                                        </Pressable>
                                    ))}
                                </VStack>
                            )}
                        />
                        {errors.gender && <Text color="$negative" fontSize="$sm" mt="$1">{errors.gender.message}</Text>}
                    </FormControl>

                    {selectedGender === "NON_BINARY" && (
                        <FormControl isInvalid={!!errors.pronoun}>
                            <FormControlLabel><Label>{t("stepBirthAndGender.pronounTitle")}</Label></FormControlLabel>
                            <Controller
                                control={control}
                                name="pronoun"
                                render={({ field: { onChange, value } }) => (
                                    <HStack space="md" mt="$4">
                                        {pronounOptions.map(option => (
                                            <Pressable key={option.value} onPress={() => onChange(option.value)}
                                                flex={1} py="$3" px="$4" borderWidth={1} borderRadius="$md"
                                                borderColor={value === option.value ? "$primaryDefault" : "$gray300"}
                                                bg={value === option.value ? "$primaryLight" : "transparent"}
                                            >
                                                <HStack  alignItems="center" justifyContent="center" gap="$2">
                                                    <IconComponent type="pronoun" value={option.value} color={Colors.gray700} />
                                                    <Text fontWeight={value === option.value ? "bold" : "normal"}>{option.label}</Text>
                                                </HStack>
                                            </Pressable>
                                        ))}
                                    </HStack>
                                )}
                            />
                            {errors.pronoun && <Text color="$negative" fontSize="$sm" mt="$1">{errors.pronoun.message}</Text>}
                        </FormControl>
                    )}
                
                 
                 <Divider />
                 <Title>{t("editProfile.professionalInfo")}</Title>
                <ConfigItem
                                  title={t("editProfile.sections.verifyAccount")}
                                  color="#FF3B30"
                                  textColor="#FF3B30"
                                  icon={CheckCircle}
                                  onPress={() => {
                                    toast({
                                      title: t("editProfile.comingSoon.title"),
                                      preset: "done",
                                      duration: 3000,
                                      message: t("editProfile.comingSoon.message"),
                                    });
                                  }}
                                />
                </VStack>
            </ScrollView>

            {showDatePicker && (
                <DateTimePicker
                    value={parseDate(watch("birthDate"))}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                    maximumDate={new Date()}
                />
            )}

            <ConfirmationModal
                isOpen={isSaveModalOpen}
                onClose={() => setIsSaveModalOpen(false)}
                onConfirm={() => {
                    handleSubmit(handleSave)();
                    setIsSaveModalOpen(false);
                }}
                title={t("personalData.modals.saveTitle")}
                message={t("personalData.modals.saveMessage")}
            />

            <ConfirmationModal
                isOpen={isBackModalOpen}
                onClose={() => setIsBackModalOpen(false)}
                onConfirm={() => {
                    router.back();
                    setIsBackModalOpen(false);
                }}
                title={t("personalData.modals.discardTitle")}
                message={t("personalData.modals.discardMessage")}
                invert
            />
        </BaseContainer>
    );
};

const styles = StyleSheet.create({
    maskInput: {
        fontSize: 16,
        color: "#111827",
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal:12,
    },
    calendarIcon: {
        position: 'absolute',
        right: 0,
        height: '100%',
        justifyContent: 'center',
        paddingHorizontal: 8,
    }
});

export default UserProfileForm;
