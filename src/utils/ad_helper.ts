// dart:io Platform checks -> user agent checks. AdMob banner units only exist in the Android / iOS apps.
const isAndroid = () => /android/i.test(navigator.userAgent);
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

export class AdHelper {
  static get bannerAdUnitId(): string {
    if (isAndroid()) {
      return 'ca-app-pub-3940256099942544/6300978111';
    } else if (isIOS()) {
      return 'ca-app-pub-3940256099942544/6300978111';
    } else {
      throw new Error('Unsupported platform');
    }
  }
}
