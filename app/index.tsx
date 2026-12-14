import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Image, View } from "react-native";
import { tokenStorage, userStorage } from "../src/utils/storage";

export default function Index() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const isMountedRef = useRef(true);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    
    const checkIntro = async () => {
      try {
        const [accessToken, user] = await Promise.all([
          tokenStorage.getAccessToken(),
          userStorage.getUser(),
        ]);

        timeoutRef.current = setTimeout(() => {
          if (!isMountedRef.current) return;
          if (accessToken && user) {
            router.replace("/(parent)/home");
          } else {
            router.replace("./welcome");
          }
          if (isMountedRef.current) {
            setLoading(false);
          }
        }, 3000);
      } catch (e) {
        console.log("Error checking auth:", e);
        if (isMountedRef.current) {
          router.replace("./welcome");
        }
      }
    };
    checkIntro();
    
    return () => {
      isMountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#407d99bd]">
        {/* Centered GIF */}
      <Image className="mb-14"
        source={require("../assets/images/hayaa.png")}
        style={{ width: 290, height: 290 }}
        resizeMode="contain"
      />
      
      {/* Logo positioned at the bottom */}
      <View className="bottom-16 w-full items-center">
        {/* <Image
          source={require("../assets/icons/hayaa.png")}
          style={{ width: 130, height: 50 }}
          resizeMode="contain"
        /> */}
      </View>
        {/* <Text className="text-[44px] font-mediam pt-[290px]"></Text> */}
      </View>
    );
  }

  return null;
}