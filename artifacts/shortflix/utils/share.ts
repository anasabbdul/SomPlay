import { Share, Platform } from 'react-native';

export async function shareDrama(title: string, dramaId: string): Promise<boolean> {
  const url = `https://somplay.app/drama/${dramaId}`;
  const message = `Watch "${title}" on SomPlay\n${url}`;
  try {
    const result = await Share.share(
      Platform.OS === 'ios'
        ? { message, url }
        : { message, title: `${title} · SomPlay` },
    );
    return result.action !== Share.dismissedAction;
  } catch {
    return false;
  }
}
