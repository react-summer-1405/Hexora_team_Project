
import useLocale, { useApiText } from "../../hooks/useLocale";
import { useEffect, useState } from "react";
import { Skeleton } from "@heroui/react";
import {
  MapContainer,
  TileLayer,
  Marker,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import toast from "react-hot-toast";
import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import Button from "../../common/Button";
import axios from "axios";
import {
  useProfile,
  useUpdateProfile,
} from "../../../hooks/dashboard/userProfile";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const DEFAULT_CENTER = [35.6892, 51.389];

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

function FlyToPosition({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(position, Math.max(map.getZoom(), 15));
    }
  }, [position, map]);

  return null;
}

export default function LocationPicker() {
  const { t, language, direction } = useLocale();
  const apiText = useApiText();

  const [location, setLocation] = useState({
    latitude: null,
    longitude: null,
  });

  const [address, setAddress] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  const { mutate, isPending } = useUpdateProfile();
  const { data: profile, isLoading } = useProfile();

  const birthDay = profile?.birthDay ?? "";

  const position =
    location.latitude !== null && location.longitude !== null
      ? [location.latitude, location.longitude]
      : null;

  const fetchAddress = async (lat, lng) => {
    try {
      const response = await axios.get(
        "https://nominatim.openstreetmap.org/reverse",
        {
          params: {
            format: "jsonv2",
            lat,
            lon: lng,
            "accept-language": language,
          },
        },
      );

      setAddress(response.data?.display_name ?? "");
    } catch (error) {
      setAddress("");
      toast.error(t("دریافت آدرس انجام نشد"));
    }
  };

  const handlePick = (lat, lng) => {
    setLocation({
      latitude: lat,
      longitude: lng,
    });

    setAddress("");
    fetchAddress(lat, lng);
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      toast.error(t("مرورگر شما از موقعیت‌یابی پشتیبانی نمی‌کند"));
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handlePick(pos.coords.latitude, pos.coords.longitude);
        setIsLocating(false);
      },
      () => {
        toast.error(t("دسترسی به موقعیت مکانی داده نشد"));
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
    );
  };

  const handleSubmit = () => {
    if (location.latitude === null || location.longitude === null) {
      toast.error(t("لطفاً ابتدا موقعیت خود را روی نقشه انتخاب کنید"));
      return;
    }

    mutate({
      BirthDay: birthDay,
      Latitude: location.latitude,
      Longitude: location.longitude,
    });
  };

  if (isLoading) {
    return (
      <div
        dir={direction}
        className="flex w-full flex-col gap-4"
      >
        <Skeleton className="h-6 w-3/4 max-w-sm rounded-lg sm:w-1/2">
          <div className="h-6 w-full rounded-lg bg-default-200"></div>
        </Skeleton>

        <div className="flex justify-start">
          <Skeleton className="h-[48px] w-full rounded-[24px] sm:w-[150px]">
            <div className="h-full w-full rounded-[24px] bg-default-200"></div>
          </Skeleton>
        </div>

        <Skeleton className="h-[250px] w-full rounded-[16px] sm:h-80">
          <div className="h-full w-full rounded-[16px] bg-default-200"></div>
        </Skeleton>

        <Skeleton className="mt-2 h-[48px] w-full rounded-[24px] sm:w-[150px]">
          <div className="h-full w-full rounded-[24px] bg-default-200"></div>
        </Skeleton>
      </div>
    );
  }

  return (
    <div
      dir={direction}
      className="flex w-full flex-col gap-4"
    >
      <h4 className="self-start text-sm font-bold text-primary sm:text-base">
        {t("داخل نقشه موقعیت مکانی محل سکونت خود را انتخاب کنید")}
      </h4>

      <div className="flex w-full justify-start sm:w-auto">
        <div className="w-full sm:w-auto">
          <Button
            color="bg-primary"
            content={
              isLocating
                ? t("در حال یافتن موقعیت...")
                : t("موقعیت من")
            }
            onClick={handleLocateMe}
            disabled={isLocating}
            customStyle="w-full sm:w-auto"
          />
        </div>
      </div>

      <MapContainer
        center={position ?? DEFAULT_CENTER}
        zoom={13}
        zoomControl={false}
        className="h-[250px] w-full rounded-[16px] sm:h-80"
      >
        <ZoomControl
          key={language}
          position={direction === "rtl" ? "topright" : "topleft"}
          zoomInTitle={t("بزرگ‌نمایی")}
          zoomOutTitle={t("کوچک‌نمایی")}
        />
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ClickHandler onPick={handlePick} />

        <FlyToPosition position={position} />

        {position && (
          <Marker
            position={position}
            alt={t("موقعیت انتخاب‌شده")}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const { lat, lng } = e.target.getLatLng();
                handlePick(lat, lng);
              },
            }}
          />
        )}
      </MapContainer>

      {address && (
        <p
          dir="auto"
          className="text-xs font-medium leading-6 text-text-muted sm:text-sm"
        >
          {t("آدرس انتخاب‌شده:")} {apiText(address)}
        </p>
      )}

      <div className="mt-2 w-full sm:w-auto">
        <Button
          color="bg-primary"
          content={
            isPending
              ? t("در حال ثبت موقعیت...")
              : t("ثبت موقعیت")
          }
          onClick={handleSubmit}
          disabled={isPending || !position}
          customStyle="w-full sm:w-auto"
        />
      </div>
    </div>
  );
}
