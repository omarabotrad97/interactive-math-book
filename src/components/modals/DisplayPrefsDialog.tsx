import { SettingsDialog, type SettingsDialogProps } from './SettingsDialog';

export type DisplayPrefsDialogProps = SettingsDialogProps;

export function DisplayPrefsDialog(props: DisplayPrefsDialogProps) {
  return <SettingsDialog {...props} />;
}
