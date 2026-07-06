import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { setRegion,setRegionPopup } from "../../store/appSlice";
import portalApi from "../../services/Api";

const REGIONS = [
  { label: "🇺🇸 United States", value: "US", bucket: "smartupload-79b29-us" },
  { label: "🇪🇺 Europe", value: "EUROPE CENTRAL-2", bucket: "smartupload-79b29-europe" },
  { label: "🇦🇺 Australia", value: "AUSTRALIA SOUTHEAST-1", bucket: "smartupload-79b29-aus" },
];

const RegionSelectionModal: React.FC = () => {
  const dispatch = useDispatch();
  const [selectedRegion, setSelectedRegion] = useState<string>("US");
  const [saving, setSaving] = useState(false);

  const handleConfirm = async () => {
    dispatch(setRegionPopup(false))
    dispatch(setRegion(selectedRegion))
    setSaving(true);
    try {
      const res = await portalApi.saveRegion(selectedRegion);
      dispatch(res.data.region)

    } catch (err) {

    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 w-full max-w-[390px] shadow-2xl">
        <h2 className="text-xl font-bold text-gray-900 mb-1">
          Choose your storage region
        </h2>
        <p className="text-sm text-gray-400 mb-5">
          Your files will be stored here. Cannot be changed later.
        </p>

        <div className="flex flex-col gap-3">
          {REGIONS.map((r) => (
            <div
              key={r.value}
              onClick={() => setSelectedRegion(r.value)}
              className={`border rounded-2xl px-4 py-3 cursor-pointer transition-all ${
                selectedRegion === r.value
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200"
              }`}
            >
              <p className="font-semibold text-gray-800">{r.value}</p>
              <p className="text-xs text-gray-400">{r.bucket}</p>
            </div>
          ))}
        </div>

        <button
          onClick={handleConfirm}
          disabled={saving}
          className="mt-5 w-full py-3 rounded-xl font-semibold text-white bg-blue-500 hover:bg-blue-600 transition-all cursor-pointer disabled:bg-gray-300"
        >
          {saving ? "Saving..." : "Confirm Region"}
        </button>
      </div>
    </div>
  );
};

export default RegionSelectionModal;