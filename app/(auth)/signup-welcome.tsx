import { useRouter } from "expo-router";
import { SignupWelcome } from "@/components/signup/SignupWelcome";

const SignupWelcomeScreen = () => {
    const router = useRouter();
    return <SignupWelcome onFinish={() => router.replace("/(tabs)/explore")} />;
};

export default SignupWelcomeScreen;
