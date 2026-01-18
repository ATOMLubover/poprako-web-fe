import { LogoutRow, SettingList } from "@/features/settings";

export default function SettingsPage() {
  return (
    <div className="flex flex-col items-center justify-center p-4">
      <SettingList>
        <LogoutRow />
      </SettingList>
    </div>
  );
}
