# AI Duplicants · 한국어

[简体中文](../zh/README.md) · [English](../en/README.md) · [한국어](../ko/README.md) · [Русский](../ru/README.md)

새 기지를 꾸릴 때나 인쇄 포드를 사용할 때 AI를 모티브로 한 복제체 11명을 만날 수 있어요. 걷거나 일할 때는 게임의 기존 동작을 따르고, 표정과 머리 모양, 옷차림은 저마다 달라요. 날개와 꼬리도 몸과 조금씩 엇박자로 움직여요. Windows용 Steam판 U60(빌드 766861)에서 확인했어요.

**플레이 영상**　[YouTube(영어)](https://youtu.be/_yWAkGQtOUg) · [빌리빌리(중국어)](https://www.bilibili.com/video/BV1qX21ztEHF)

[캐릭터 한눈에 보기](../../art/lineup.png) · [동작 살펴보기](../../review/index.html) · [캐릭터 이야기와 참고 자료(중국어)](../../stories.md) · [테스트 기록(중국어)](../../testing.md)

## 설치하고 기지에 맞이하기

**Steam 창작마당**　[AI Duplicants 구독하기](https://steamcommunity.com/sharedfiles/filedetails/?id=3866453089)를 누르세요. 다운로드가 끝나면 메인 메뉴에서 모드를 켜고 안내에 따라 게임을 다시 시작하세요. 로컬 버전이 이미 있다면 두 버전 중 하나만 켜세요.

**직접 설치하기**　직접 만든 배포 파일을 설치할 때는 다음 순서를 따라 주세요.

1. 저장 파일을 백업한 다음 게임을 종료하세요. 빌드한 `Lila.OniDuplicants.zip`을 문서 폴더 아래 `Klei/OxygenNotIncluded/mods/Local/Lila.OniDuplicants/`에 풀어 주세요. 그 안에 `mod.yaml`과 `Lila.OniDuplicants.dll`이 바로 보여야 해요. 소스 코드를 받았다면 아래 빌드 절차를 먼저 따라 주세요.
2. 메인 메뉴의 모드 목록에서 **AI Duplicants**를 켜고 게임을 다시 시작하세요. 새 게임에서 일반 복제체 후보를 다시 뽑거나 기존 기지에서 다음 인쇄 기회를 기다리면 돼요.
3. 이미 함께 지내는 복제체의 이름과 특성, 관심사는 그대로예요. 이 캐릭터들이 있는 저장 파일을 불러올 때는 모드를 켜 두세요. 모드를 제거한 뒤에도 정상적으로 불러올 수 있는지는 확인하지 않았어요.

다른 모드 없이도 쓸 수 있어요. 복제체 정보 창과 침대 배정 목록에 전용 초상화가 표시돼요. Duplicant Stat Selector(DSS)를 쓰면 미리 보기의 비율을 맞추고, Duplicant Status Bar에서는 표정에 따라 초상화가 바뀌어요.

## 설정

메인 메뉴에서 **모드 → AI Duplicants → 설정**을 여세요. **기본값 복원**을 눌렀을 때도 마지막에 **저장**을 눌러야 적용돼요. 설정 파일은 게임 문서 폴더의 `mods/config/Lila.OniDuplicants/settings.json`에 있고, 같은 컴퓨터의 여러 기지에서 함께 써요.

- **새 캐릭터의 기본 이름**은 한 명당 32자까지 입력할 수 있어요. 빈칸으로 두면 현재 언어의 기본 이름을 써요. 한국어판에서는 모두 영문 이름으로 표시돼요.
- **보호복 착용 시 전용 의상 유지**를 켜면 머리 옆 아이콘으로 보호복을 구분할 수 있어요. 파란 산소통은 기압복, 주황색 로켓은 제트복, 노란 방사선 표시는 납 보호복이에요. 옷을 벗으면 아이콘도 사라져요.
- **일반 의상과 옷장 외형 숨기기**를 켜면 전용 의상과 신발이 그대로 보여요. 처음 설치하면 두 옵션 모두 켜져 있어요. 장비 효과와 옷장에서 고른 항목은 유지되고, 업데이트할 때는 기존 설정을 유지해요.
- **모드 복제체 후보 비율**을 **자동**으로 두면 게임이 평소처럼 후보를 뽑아요. 0부터 100까지 숫자를 입력하면 일반 복제체 후보 한 자리마다 그 비율로 모드 캐릭터를 뽑아요. 한쪽에 후보가 없으면 다른 쪽에서 채워요. 인쇄 주기와 복제체 후보 수, 보급품이 나올 확률은 그대로예요.

## 좋아하는 일과 반응

무작위로 뽑을 때는 50% 확률로 기존 관심사 1`3개 중 한 자리에 선호 분야가 들어가요. 나머지 경우에도 우연히 같은 분야가 나올 수 있어요. 능력치 점수를 더 주지는 않아요. 관심사나 특성을 미리 지정했거나 디버그 모드로 생성한 경우에는 이 규칙을 건너뛰어요. DSS에서 반응을 끄거나 프리셋을 적용하면 결과가 달라질 수 있어요.

| 복제체 | 선호 분야 | 스트레스 반응 | 기쁠 때 반응 |
| --- | --- | --- | --- |
| ChatGPT | 의료 | 못생긴 울보 | 벌룬 아티스트 |
| Claude | 연구 | 밴시 | 초생산성 |
| DeepSeek | 연구 | 폭식가 | 초생산성 |
| Gemini | 장식 | 못생긴 울보 | 스파클 스트리커 |
| GLM | 정리 | 폭식가 | 스티커 폭탄사 |
| Grok | 굴착 | 파괴적 | 스파클 스트리커 |
| Hunyuan | 건설 | 못생긴 울보 | 벌룬 아티스트 |
| Kimi | 기계 작동 | 밴시 | 요들러 |
| MiniMax | 사육 | 밴시 | 스티커 폭탄사 |
| Qwen | 조리 | 폭식가 | 벌룬 아티스트 |
| Doubao | 장식 | 못생긴 울보 | 요들러 |

## 처음으로 배포 파일 만들기

플레이만 하려면 Steam 창작마당에서 구독하면 됩니다. 직접 수정한 모드를 배포하려면 Windows에서 아래 절차를 따라 주세요.

1. Steam에서 게임을 설치하고 [.NET SDK](https://dotnet.microsoft.com/download)를 받으세요. 다운로드 항목에서 **SDK**를 선택합니다. 애니메이션과 초상화는 이미 들어 있어 그림 제작 도구 없이도 빌드할 수 있어요.
2. [GitHub 저장소](https://github.com/lila-reed/lila_oni_duplicants)에서 **Code → Download ZIP**을 누르고 압축을 풉니다. `build.ps1`과 `mod.yaml`이 함께 보이는 폴더를 여세요.
3. 파일 탐색기 주소 표시줄에 `powershell`을 입력하고 Enter를 누릅니다. `dotnet --version`으로 SDK 버전이 표시되는지 확인한 다음 아래 명령을 실행하세요.

```powershell
./build.ps1
```

4. 화면에 `Packaged`가 나오면 **`bin/Lila.OniDuplicants.zip`**이 완성된 거예요. GitHub에서 받은 ZIP은 소스 코드이고, 게임에 설치할 파일은 방금 만든 ZIP입니다.
5. 직접 시험해 보려면 게임을 종료한 다음 `./build.ps1 -Install`을 실행하세요. 창작마당 버전을 끄고 로컬 버전만 켠 뒤 테스트용 기지에서 복제체 후보를 다시 뽑아 이름, 외형, 설정을 확인합니다.

게임을 찾을 수 없다는 메시지가 뜨면 Steam 라이브러리에서 게임을 우클릭하고 **관리 → 로컬 파일 보기**를 선택하세요. 아래 경로를 `OxygenNotIncluded.exe`가 있는 폴더로 바꿔 실행합니다.

```powershell
./build.ps1 -GameDir 'D:\SteamLibrary\steamapps\common\OxygenNotIncluded'
```

## Steam 창작마당에 올리기

1. 배포용 ZIP을 우클릭하고 **모두 압축 풀기**를 선택합니다. 매번 빈 폴더에 푸세요. `mod.yaml`, `mod_info.yaml`, `Lila.OniDuplicants.dll`, `anim`, `portraits`, JSON 파일 두 개가 한꺼번에 보이는 폴더를 찾습니다.
2. Steam 라이브러리 필터에서 **도구**를 켜고 **Oxygen Not Included Uploader**를 찾아 실행합니다. 처음 올릴 때는 **Add**를 누르세요. 기존 항목을 업데이트하려면 이름과 File ID를 먼저 확인하고 **Edit**를 누릅니다.
3. **Update Data**에서 1단계의 폴더를 고릅니다. 폴더 안의 파일이 전부 올라가니 저장소 전체나 `bin`, 게임 폴더, ZIP을 선택하지 마세요. 저장 파일과 녹화 도구도 제외합니다.
4. **Update Preview Image**에서 [workshop/preview.png](../../workshop/preview.png)를 선택합니다. **Update Details**에 이름과 소개를 적고 **Mod Type**과 **DLC Compatibility**에서 알맞은 항목을 고르세요. [소개 예시](../../workshop/description.txt)를 참고하되 수정판에는 변경 사항과 출처, 원작자를 명시하세요.
5. 경로와 저작권 표시, 태그를 확인하고 **Publish!**를 누릅니다. 목록에 **Published**가 뜨면 **View this mod on Steam Workshop**으로 이동해 표지, 소개, 공개 범위를 확인하세요. 처음에는 비공개일 수 있습니다. 공개하려면 해당 페이지에서 공개 범위를 바꾸세요. 업데이트할 때는 교체할 부분만 체크하면 됩니다.

## 복제체 추가하기

소스 코드에서 [Crew.Profiles](../../src/mod.cs), [캐릭터 목록](../../art/crew.json), [네 언어의 번역](../../resources/languages.json) 끝에 새 캐릭터를 같은 순서로 추가합니다. 기존 번호는 유지하세요. 방향별 얼굴과 머리, 의상을 그리고 인원수에 맞춰 테스트와 미리보기, 동작 확인 페이지의 배치를 수정합니다. 아래 순서대로 그림을 다시 만든 뒤 패키지를 빌드하세요. 설정의 후보 비율은 등장 확률만 바꿉니다.

## 그림 수정과 검사

Windows x64, Node.js 26, npm을 준비하세요. 예제 경로는 본인의 설치 위치로 바꿔 주세요. 도구 설치 스크립트는 [kanimal-SE 1.3.31](https://github.com/skairunner/kanimal-SE/releases/tag/1.3.31)을 내려받아 SHA-256을 확인해요. 처음 준비를 마친 뒤에는 `npm run art`부터 실행해도 돼요.

```powershell
$env:ONI_GAME_DIR = 'D:\Program Files (x86)\Steam\steamapps\common\OxygenNotIncluded'
npm ci
./scripts/setup_tools.ps1
npm run art
npm test
npm run check:motion
./build.ps1
```

표지는 현재 캐릭터의 기본 자세를 사용합니다. `npm run preview`를 실행하면 `workshop/preview.png`가 다시 만들어져요. 인물 배치는 [workshop_preview.cjs](../../scripts/workshop_preview.cjs)에서 바꿀 수 있습니다.

- [art 폴더](../../art/)의 원본을 수정하세요. 얼굴형과 눈 간격은 `proportions.cjs`, 표정과 눈동자는 `faces.cjs`와 `irises.cjs`, 머리는 `hair.cjs`에서 다뤄요. 옷과 날개, 꼬리는 `outfits.cjs`와 `dresses.cjs`를 확인하세요.
- [생성 스크립트](../../scripts/make_art.cjs)가 `obj/spriter/catalog/`에 부위별 그림과 SCML을 만들어요. 투명 여백을 자른 뒤 게임 단위에 맞게 기준점을 보정해요. 원본과 생성 결과를 함께 커밋하세요. 아틀라스를 직접 고치면 다음 생성 때 덮어써요. 중간 SCML은 게임에 넣지 마세요.
- 저장 파일이 캐릭터 순서와 `817100–817110` 번호를 사용해요. 소개 글을 고칠 때는 [art/crew.json](../../art/crew.json)의 중국어 원문과 [languages.json](../../resources/languages.json)의 네 언어를 함께 확인하고 `npm run art`로 사본을 갱신하세요. 외부 원화 파일은 필요 없어요.
- 게임의 프레임 번호는 중간에 비는 곳이 있어요. 예를 들어 눈 모양 29번은 0부터 세면 28번 칸에 들어가요. 먼저 [poses.cjs](../../scripts/poses.cjs)를 확인하세요. [motion.cs](../../src/motion.cs)에서 이벤트 시점은 유지하고 꼬리는 몸통의 로컬 좌표에서 음의 X 방향으로 그려요. 좌우 반전은 게임이 처리해요. 옆모습에는 가까운 쪽 입만 보이고 씹을 때는 볼에 옅은 홍조가 돌아요. 게임이 업데이트되면 기준점과 겹치는 순서를 다시 확인하세요.

## 동작 비교와 다시 촬영하기

`review` 폴더 전체를 내려받아 브라우저에서 [index.html](../../review/index.html)을 여세요. 한 명을 고르고 장면을 고정한 뒤 다른 동작으로 바꿔 금색 슬라이더를 움직여 보세요. 일시 정지 상태에서 동작마다 12장씩 촬영했어요. 원본 프레임은 0부터 세요. 이미지를 바꿨다면 다시 촬영해야 해요. 이동 경로와 작업 완료 여부, 시설에 가려지는 부분은 실제 게임에서 확인하세요.

바닥과 식탁에서 먹는 동작을 모두 살펴보세요. 첫입을 먹고 나서도 씹을 때마다 입이 움직이는지 확인하세요. 좌우 반전을 누르면 GLM은 게임에서 따로 촬영한 반대쪽 모습을 보여 줘요. 리본과 허리띠의 Z를 확인해 보세요. 다른 캐릭터는 화면을 그대로 뒤집어요.

다시 촬영할 때만 `ONI_GAME_DIR`을 설정하고 최신 모드를 설치한 다음 별도 도구를 빌드하세요.

```powershell
dotnet build scripts/review/capture.csproj -c Release
```

1. 게임을 종료한 상태에서 `scripts/review/bin/Release/netstandard2.1/Lila.ReviewCapture.dll`을 설치된 모드 DLL 옆에 두세요. 원래 저장 파일은 보관하고 테스트용 사본 `Lila-Review.sav`를 만드세요.
2. 사본을 불러와 일시 정지하고 전용 의상을 입은 11명이 한 명씩 모두 화면에 들어오게 하세요. `npm run review:request`를 실행하세요. 촬영 중에는 화면을 옮기거나 일시 정지를 풀지 마세요.
3. `%LOCALAPPDATA%/Lila.OniDuplicants/review/complete.txt`가 생기고 로그에 `Restored controllers`가 나타나면 `npm run review:pack`을 실행하세요. 페이지를 다시 열어 결과를 확인하세요. 동작과 프레임 수는 [plan.js](../../review/plan.js)에 있어요.
4. 일시 정지를 확인한 뒤 게임을 정상 종료하고 촬영 도구 DLL을 빼세요. 검토한 WebP 파일과 페이지 코드만 커밋하세요. 게임 DLL, 저장 파일, 개인 설정과 촬영 원본은 올리지 마세요.

## 제작 및 저작권

**Codex GPT 6.3 Astra**가 AI로 개발에 참여했습니다. 코드는 [MIT 라이선스](../../LICENSE)를 따릅니다. 원작 캐릭터 디자인의 저작권은 [ZipZipPipe(빌리빌리 채널)](https://space.bilibili.com/4168597)에게 있습니다. 원작자의 사전 허락 없이 캐릭터 디자인을 상업적으로 이용할 수 없습니다.
