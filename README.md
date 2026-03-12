# 🕵️ IMPOSTOR — Party Game App

A viral-ready pass-and-play party game for 4–12 players. Built with React Native + Expo.  
One player is secretly the Impostor. Everyone else knows the secret word. Can they fool the group?

---

## 🚀 Quick Start (Expo Go)

### Prerequisites
- Node.js 18+
- Expo Go app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) | [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### 1. Install dependencies
```bash
cd impostor
npm install
```

### 2. Set up Firebase (for optional cloud sync)
> **Note:** The app works fully offline without Firebase.  
> Firebase is only needed if you want game state to persist across app restarts.

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a project
3. Add a **Web App**
4. Enable **Firestore Database** (start in test mode)
5. Copy your config into `src/utils/firebase.js`

If you skip Firebase, the game still works perfectly — all state is kept in React memory during the session.

### 3. Start the development server
```bash
npm start
```

### 4. Scan the QR code
- Open **Expo Go** on your phone
- Scan the QR code shown in the terminal
- The app loads instantly 🎉

---

## 🎮 How to Play

| Step | What Happens |
|------|-------------|
| **Lobby** | Add 4–12 player names, tap Start |
| **Role Reveal** | Pass the phone — each player privately sees their role |
| **Clue Round** | Each player says ONE word clue (30s timer) |
| **Voting** | Each player votes on who they think is the Impostor |
| **Results** | Vote tallies revealed |
| **Impostor's Guess** | If caught, the Impostor gets ONE chance to guess the word |
| **Game Over** | Winner announced with confetti 🎉 |

### Winning
- **Civilians win** if: they vote out the Impostor AND the Impostor guesses wrong
- **Impostor wins** if: they survive the vote OR they guess the secret word correctly

---

## 📁 Project Structure

```
impostor/
├── App.js                          # Root component + state machine
├── app.json                        # Expo config
├── package.json
└── src/
    ├── utils/
    │   ├── gameEngine.js           # Pure game logic (no UI)
    │   ├── wordDatabase.js         # 10 categories × 25 words
    │   ├── firebase.js             # Firebase config (fill in your keys)
    │   ├── gameStore.js            # Firestore read/write helpers
    │   └── theme.js                # Design tokens
    ├── components/
    │   ├── UI.js                   # Shared components (Button, Avatar, Card…)
    │   ├── Timer.js                # 30s countdown timer
    │   └── PlayerList.js           # Reusable player list
    └── screens/
        ├── LobbyScreen.js          # Add players, start game
        ├── RoleRevealScreen.js     # Pass-and-play role reveal
        ├── ClueRoundScreen.js      # Timed clue entry
        ├── VotingScreen.js         # Anonymous voting
        ├── VoteResultsScreen.js    # Vote tally + drama
        ├── ImpostorGuessScreen.js  # Last-chance word guess
        └── GameOverScreen.js       # Winner + confetti + recap
```

---

## 🗄️ Game State Machine

```
LOBBY → ROLE_REVEAL → CLUE_ROUND → VOTING → VOTE_RESULTS
                                                  ↓
                                          (correct vote?)
                                         ↙             ↘
                                IMPOSTOR_GUESS       GAME_OVER
                                      ↓
                                   GAME_OVER
```

---

## 📦 Dependencies

| Package | Purpose |
|---------|---------|
| `expo` | Build toolchain |
| `expo-linear-gradient` | Gradient backgrounds & buttons |
| `expo-haptics` | Tactile feedback |
| `react-native-reanimated` | Smooth animations |
| `react-native-safe-area-context` | Safe area handling |
| `firebase` | Optional cloud state sync |

---

## 🌍 Deploy to Production

### TestFlight / Play Store
```bash
npm install -g eas-cli
eas login
eas build --platform all
```

### Expo Updates (OTA)
```bash
eas update --branch production
```

---

## 🎨 Customization

- **Add words**: Edit `src/utils/wordDatabase.js` — add categories or words
- **Change timer**: Edit the `seconds` prop on `<Timer />` in `ClueRoundScreen.js`
- **Colors/theme**: Edit `src/utils/theme.js`
- **Add impostors**: In `gameEngine.js`, `initRound()` — change impostor count logic

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| Metro bundler error | `npx expo start --clear` |
| Firebase permission error | Set Firestore rules to test mode |
| App not loading on phone | Ensure phone + computer on same WiFi |
| Expo Go version mismatch | Update Expo Go from App Store |

---

Made with ❤️ for party nights
