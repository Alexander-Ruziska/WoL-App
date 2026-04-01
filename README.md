# WoL Relay

WoL Relay is a two-part Wake-on-LAN system designed for reliability on modern networks where phone-originated broadcast packets often fail.

## Projects

- `mobile/`: Expo React Native app for Android-first device management and one-tap wake requests.
- `relay/`: Node.js relay service that receives HTTP requests and broadcasts WOL magic packets on the LAN.

## Mobile app features

- Add, edit, and remove saved devices.
- Save device data locally with AsyncStorage.
- Trigger wake requests with a single tap.
- Surface up to four Android home screen shortcuts through `expo-quick-actions`.

## Relay service features

- `GET /wake?mac=00:11:22:33:44:55`
- `GET /wake?id=office-pc` using entries in `relay/config/devices.json`
- `GET /devices`
- `GET /health`
- `POST /shutdown` placeholder for future support

## Run locally

### 1. Start the relay

```bash
cd relay
cp .env.example .env
npm install
npm run dev
```

The relay listens on `http://0.0.0.0:3000` by default.

### 2. Start the mobile app

```bash
cd mobile
npm install
npm run android
```

In the app, add a device with a relay URL like `http://192.168.1.2:3000/wake`.

## Example API usage

```bash
curl "http://192.168.1.2:3000/wake?mac=00:11:22:33:44:55"
```

```bash
curl "http://192.168.1.2:3000/wake?id=office-pc"
```

## Notes

- Android shortcuts require a development build or installed app. Expo Go does not expose native quick actions.
- `statusIp` is stored for future online checks, but the MVP does not probe hosts yet.
- For routers or Linux relays, set `BROADCAST_ADDRESS` if `255.255.255.255` is not routed correctly on your network.