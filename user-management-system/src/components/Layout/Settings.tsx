import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { TEXT_SIZES, findTextSize, loadTextSize, saveTextSize, TextSizeId } from "../../utils/textSize";
import { joinedDate } from "../../utils/user";
import Avatar from "../Common/Avatar";

const Settings = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [selected, setSelected] = useState<TextSizeId>(() => loadTextSize().id);
  const [saved, setSaved] = useState(false);
  const preview = findTextSize(selected);

  const handleSave = () => {
    saveTextSize(selected);
    setSaved(true);
  };

  return (
    <div className="page">
      <div>
        <p className="eyebrow">Preferences</p>
        <h1>Settings</h1>
      </div>

      <section aria-label="Text size" className="card settings-card">
        <div>
          <h2>Text size</h2>
          <p className="settings-sub">Applies to every screen. Saved on this device.</p>
        </div>
        <div role="radiogroup" aria-label="Text size" className="size-options">
          {TEXT_SIZES.map((size) => (
            <label key={size.id} className="size-option">
              <input
                type="radio"
                name="text-size"
                value={size.id}
                checked={size.id === selected}
                onChange={() => {
                  setSelected(size.id);
                  setSaved(false);
                }}
              />
              <span aria-hidden="true" className="size-sample" style={{ fontSize: size.sample }}>
                Aa
              </span>
              <span className="size-label">{size.label}</span>
            </label>
          ))}
        </div>
        {user && (
          <div className="size-preview">
            <p className="size-preview-title">Preview</p>
            <div className="size-preview-user">
              <Avatar user={user} />
              <div>
                <p className="size-preview-name" style={{ fontSize: preview.previewName }}>
                  {user.username}
                </p>
                <p className="size-preview-detail" style={{ fontSize: preview.previewDetail }}>
                  {user.email} · Joined {joinedDate(user)}
                </p>
              </div>
            </div>
          </div>
        )}
        <div className="form-actions">
          {saved && (
            <p role="status" className="settings-saved">
              Saved.
            </p>
          )}
          <button type="button" className="button button-primary" onClick={handleSave}>
            Save
          </button>
        </div>
      </section>
    </div>
  );
};

export default Settings;
