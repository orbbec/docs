# 数据采集接口

## 创建数据采集设备

将已创建的设备接管为数采设备。底层设备句柄的所有权转移给返回的 DataAcquisitionDevice，传入的设备处于移出状态。仅适用于 EGO 系列设备（Ego / EgoPro / Wrist）。

```c++
// 创建数采设备。
auto dataAcquisitionDevice = ob::DataAcquisitionDevice::fromDevice(device);
```

## 设备名称

设置或获取设备长期保存的用户自定义名称。

```c++
// 设置设备名称。
dataAcquisitionDevice->setDeviceUserName("EGO_Device_01");
// 获取当前设备名称。
auto name = dataAcquisitionDevice->getDeviceUserName();
```

## 获取设备型号

```c++
// 获取设备型号。
auto modelType = dataAcquisitionDevice->getDeviceModelType();
```

## 从 JSON 文件设置自定义元数据

从 JSON 文件读取自定义元数据并写入设备。SDK 会解析 JSON 并将其紧凑序列化后发送给设备，序列化后的内容不能超过 1000 字节。

```c++
// 从 JSON 文件设置自定义元数据。
dataAcquisitionDevice->setCustomMetadataFromJsonFile("metadata.json");
```

## 同步设备外部时间

将外部时间写入设备以校准设备时钟，时间单位为微秒。适用于作为同步从设备的 EGO 设备，可由外部主设备（如主机应用或动捕系统）通过本接口对齐双方时钟。

```c++
// 写入外部时间，单位为微秒。
uint64_t externalTimeUs = 1700000000000000ULL;
dataAcquisitionDevice->syncDeviceExternalTime(externalTimeUs);
```

## 时间同步模式

设置或获取设备的时间同步模式。可选模式为 BLE PPS、USB PPS 和 TSF。

```c++
// 时间同步模式定义如下。
/**
 * @brief 设备时间同步源。
 */
typedef enum {
    OB_TIME_SYNC_MODE_BLE_PPS = 1, /**< 蓝牙低功耗与 PPS。 */
    OB_TIME_SYNC_MODE_USB_PPS = 2, /**< USB 与 PPS。 */
    OB_TIME_SYNC_MODE_TSF     = 3, /**< 时间同步功能。 */
} OBTimeSyncMode, ob_time_sync_mode;

// 设置时间同步模式。
dataAcquisitionDevice->setTimeSyncMode(OB_TIME_SYNC_MODE_TSF);
// 获取当前时间同步模式。
auto mode = dataAcquisitionDevice->getTimeSyncMode();
```

## IMU-相机时间偏移对齐模式

设置或获取 IMU 与相机之间的时间偏移对齐模式。该属性可读可写，具体取值依设备支持情况而定。

```c++
// 获取当前对齐模式。
auto mode = dataAcquisitionDevice->getIntProperty(OB_PROP_IMU_CAMERA_TIME_SHIFT_ALIGN_MODE_INT);
// 设置 IMU-相机时间偏移对齐模式（mode 为设备支持的对齐模式取值）。
dataAcquisitionDevice->setIntProperty(OB_PROP_IMU_CAMERA_TIME_SHIFT_ALIGN_MODE_INT, mode);
```

## 设置定时曝光时间

设置未来的定时曝光时刻，按 Unix 纪元时间指定，单位为微秒。

```c++
// 设置定时曝光时间，Unix 纪元时间，单位为微秒。
uint64_t exposureTimeUs = 1700000001000000ULL;
dataAcquisitionDevice->setScheduledExposureTime(exposureTimeUs);
```

## 设置定时 I 帧请求时间

设置未来的定时 I 帧请求时刻，按 Unix 纪元时间指定，单位为微秒。

```c++
// 设置定时 I 帧请求时间，Unix 纪元时间，单位为微秒。
uint64_t requestTimeUs = 1700000001000000ULL;
dataAcquisitionDevice->setScheduledIFrameRequestTime(requestTimeUs);
```





## 获取 UTC-TSF 时间锚点

获取当前配置下的 UTC-TSF 时间锚点。返回的 `utcTsfOffset` 表示 UTC 到 TSF 的时间偏移，单位为微秒。

```c++
// 获取 UTC-TSF 时间锚点。
OBUtcTsfAnchor anchor = dataAcquisitionDevice->getUtcTsfAnchor();
```

## NTP 服务器地址

设置或获取设备使用的 NTP 服务器 IP 地址，仅支持 IPv4 或 IPv6 地址，不支持域名。

```c++
// 设置 NTP 服务器 IP 地址。
dataAcquisitionDevice->setNtpServerIp("192.168.1.100");
// 获取 NTP 服务器 IP 地址。
auto ip = dataAcquisitionDevice->getNtpServerIp();
```

## NTP 同步时间间隔

设置或获取 NTP 同步时间间隔，单位为秒。

```c++
// 设置 NTP 同步时间间隔，单位为秒。
dataAcquisitionDevice->setNtpSyncIntervalSec(60);
// 获取 NTP 同步时间间隔。
auto intervalSec = dataAcquisitionDevice->getNtpSyncIntervalSec();
```

## 多设备同步配置

获取或设置多设备同步的模式和参数。修改配置前先读取当前值，只改需要变更的字段。使用前请确认固件支持多设备同步。

```c++
// 检查属性是否支持读写。
if(dataAcquisitionDevice->isPropertySupported(OB_STRUCT_MULTI_DEVICE_SYNC_CONFIG, OB_PERMISSION_READ)
   && dataAcquisitionDevice->isPropertySupported(OB_STRUCT_MULTI_DEVICE_SYNC_CONFIG, OB_PERMISSION_WRITE)) {
    // 获取当前配置。
    auto config = dataAcquisitionDevice->getMultiDeviceSyncConfig();
    // 仅修改同步模式。
    config.syncMode = OB_MULTI_DEVICE_SYNC_MODE_PRIMARY;
    dataAcquisitionDevice->setMultiDeviceSyncConfig(config);
}
```

## 主机通知从机升级

通知从设备开始固件升级。该属性只写，传入 `true` 触发通知。

```c++
// 通知从设备开始固件升级。
dataAcquisitionDevice->setBoolProperty(OB_PROP_MASTER_DEVICE_NOTIFY_SLAVE_UPGRADE_BOOL, true);
```

## 音频播放

通过设备扬声器播放 WAV 文件。WAV 文件需为 PCM、单声道、16-bit 小端、16000 Hz。播放调用会阻塞至播放完成，也可从其他线程调用停止接口结束播放。播放音量单位为 dB，有效范围与设备型号和固件版本相关。

```c++
// 设置播放音量，单位为 dB。
dataAcquisitionDevice->setAudioPlaybackVolume(80);
// 播放 WAV 文件。
dataAcquisitionDevice->playAudioFile("/path/to/prompt.wav");
// 从其他线程调用以停止播放。
dataAcquisitionDevice->stopAudioPlayback();
```

## 音频录制开关

设置或获取设备固件录制与主机侧录制的音频开关。需在录制开始前配置。开关为 `false` 时，主机应用在本地录制中不包含音频。

```c++
// 开启音频录制。
dataAcquisitionDevice->setFwRecordingAudioEnabled(true);
// 获取音频录制开关。
bool enabled = dataAcquisitionDevice->isFwRecordingAudioEnabled();
```

## 深度录制开关

设置或获取设备固件录制与主机侧录制的深度开关。需在录制开始前配置。开关为 `false` 时，主机应用在本地录制中不包含深度帧。

```c++
// 开启深度录制。
dataAcquisitionDevice->setFwRecordingDepthEnabled(true);
// 获取深度录制开关。
bool enabled = dataAcquisitionDevice->isFwRecordingDepthEnabled();
```





## 设备音频输出开关

开启或关闭设备端音频输出。该属性可读可写。

```c++
// 开启设备音频输出。
dataAcquisitionDevice->setBoolProperty(OB_PROP_DEVICE_AUDIO_OUTPUT_ENABLE_BOOL, true);
// 获取当前开关状态。
auto enabled = dataAcquisitionDevice->getBoolProperty(OB_PROP_DEVICE_AUDIO_OUTPUT_ENABLE_BOOL);
```

## 质量检查报告开关

开启或关闭设备端质量检查报告的生成。

```c++
// 开启质量检查报告生成。
dataAcquisitionDevice->setBoolProperty(OB_PROP_QUALITY_INSPECTION_ENABLED_BOOL, true);
// 获取当前开关状态。
auto enabled = dataAcquisitionDevice->getBoolProperty(OB_PROP_QUALITY_INSPECTION_ENABLED_BOOL);
```

## 录制目标

设置或获取录制目标。0 表示录制到设备 SD 卡，1 表示录制到主机。设置录制动作前应先设置该属性。

```c++
// 设置录制目标为设备 SD 卡。
dataAcquisitionDevice->setIntProperty(OB_PROP_RECORDING_DESTINATION_INT, OB_RECORDING_DESTINATION_SD_CARD);
// 获取当前录制目标。
auto destination = dataAcquisitionDevice->getIntProperty(OB_PROP_RECORDING_DESTINATION_INT);
```

## 录制动作

对已选定的录制目标执行动作。0 为停止，1 为启动；该属性只写。目标为 SD 卡时启动或停止设备端录制；目标为主机时播放设备“开始录制”或“停止录制”语音提示。设置本属性前必须先设置录制目标。当目标为 SD 卡且立体 EGO 设备处于 60 fps 预览状态时，无法启动设备端录制。

```c++
// 启动录制。
dataAcquisitionDevice->setIntProperty(OB_PROP_RECORDING_ACTION_INT, OB_RECORDING_ACTION_START);
```

## 固件录制格式

设置或获取固件写入 SD 卡时使用的容器格式。0 为 MCAP，1 为 MP4。需在启动固件录制前配置，该属性可读可写。

```c++
// 设置固件录制容器格式为 MP4。
dataAcquisitionDevice->setIntProperty(OB_PROP_FW_RECORDING_FORMAT_INT, OB_FW_RECORDING_FORMAT_MP4);
// 获取当前格式。
auto format = dataAcquisitionDevice->getIntProperty(OB_PROP_FW_RECORDING_FORMAT_INT);
```

## 固件录制分片时长

设置或获取固件侧录制文件的分片时长，单位为分钟。该属性可读可写。

```c++
// 设置分片时长为 5 分钟。
dataAcquisitionDevice->setIntProperty(OB_PROP_FW_RECORDING_FILE_SPLIT_DURATION_MIN_INT, 5);
// 获取当前分片时长。
auto minutes = dataAcquisitionDevice->getIntProperty(OB_PROP_FW_RECORDING_FILE_SPLIT_DURATION_MIN_INT);
```

## 录制目录

设置或获取固件录制的 SD 卡目录。目录为 UTF-8 编码的 Linux 风格路径，录制进行中时不能修改。

```c++
// 设置录制目录。
dataAcquisitionDevice->setFwRecordingDirectory("/record/custom");
// 获取录制目录。
auto directory = dataAcquisitionDevice->getFwRecordingDirectory();
```

## 录制文件名

设置或获取固件录制使用的文件名。文件名为 UTF-8 字符串，录制进行中时不能修改；传入空字符串可恢复固件默认文件名。文件名长度上限为 480 字节，BLE 通道下为 64 字节。

```c++
// 设置录制文件名。
dataAcquisitionDevice->setFwRecordingFileName("session_001.mp4");
// 获取录制文件名。
auto fileName = dataAcquisitionDevice->getFwRecordingFileName();
```

## SD 卡录制统一存储开关

开启或关闭设备端 SD 卡录制文件的统一存储。该属性可读可写。

```c++
// 开启 SD 卡录制文件统一存储。
dataAcquisitionDevice->setBoolProperty(OB_PROP_SD_CARD_RECORDING_UNIFIED_STORAGE_ENABLE_BOOL, true);
// 获取当前开关状态。
auto enabled = dataAcquisitionDevice->getBoolProperty(OB_PROP_SD_CARD_RECORDING_UNIFIED_STORAGE_ENABLE_BOOL);
```





## 录制加密开关

设置或获取 SD 卡录制文件的加密开关。

```c++
// 开启录制加密。
dataAcquisitionDevice->setSDCardRecordingEncryptionEnabled(true);
// 获取录制加密开关。
bool encrypted = dataAcquisitionDevice->isSDCardRecordingEncryptionEnabled();
```

## 加密公钥

设置或获取 SD 卡录制加密使用的 PEM 格式 RSA 公钥，密钥长度须为 2048 或 4096 位。

```c++
// 设置加密公钥。
dataAcquisitionDevice->setSDCardRecordingEncryptionPublicKey(publicKeyPem);
// 获取加密公钥。
auto currentKey = dataAcquisitionDevice->getSDCardRecordingEncryptionPublicKey();
```

## 按键录制目录

设置或获取按键触发录制时是否使用已配置的录制目录。开启后，按键录制与固件录制使用同一有效目录；未配置自定义目录时使用设备默认目录。

```c++
// 开启按键录制使用已配置目录。
dataAcquisitionDevice->setButtonRecordingUseConfigDir(true);
// 获取按键录制目录开关。
bool useConfigDir = dataAcquisitionDevice->isButtonRecordingUseConfigDir();
```

## 触发 SD 卡抓拍

触发设备抓拍一张图像并保存到 SD 卡。

```c++
// 触发 SD 卡抓拍。
dataAcquisitionDevice->triggerSDCardImageCapture();
```

## 触发录制标记

触发设备端录制任务标记。

```c++
// 触发录制标记。
dataAcquisitionDevice->triggerRecordingTaskMarker();
```

## 获取录制会话结果

查询设备端保存的录制会话结果，其中 `recordingDuration` 单位为秒。

```c++
// 查询录制会话结果。
auto result = dataAcquisitionDevice->getRecordingSessionResult("/record/custom/session_001");
```

## 录制流配置列表

获取或设置设备端固件录制使用的流配置列表。

```c++
// 获取录制流配置列表。
auto profiles = dataAcquisitionDevice->getFwRecordProfileList();
// 设置录制流配置列表。
dataAcquisitionDevice->setFwRecordProfileList(profiles);
```

## MCAP topic 列表

获取或设置固件 SD 卡录制使用的 MCAP topic 映射。传入空列表可清除自定义 topic 配置。

```c++
// 获取 MCAP topic 列表。
auto topics = dataAcquisitionDevice->getFwRecordMcapTopicList();
// 设置 MCAP topic 列表。
dataAcquisitionDevice->setFwRecordMcapTopicList(topics);
```

## 获取录制分片列表

获取最近一次固件录制结果中的分片目录名。

```c++
// 获取录制分片列表。
auto parts = dataAcquisitionDevice->getFwRecordingPartList();
```

## 录制结果回调

注册固件录制结果回调，用于接收录制完成后的状态、录制目录和分片列表。取消订阅有两种方式：传入空回调，或调用清除接口。

```c++
// 设置录制结果回调。
dataAcquisitionDevice->setEgoRecordingResultCallback(
    [](const ob::DataAcquisitionDevice::EgoRecordingResult &result) {
        // 处理录制结果。
    });

// 取消订阅。
dataAcquisitionDevice->clearEgoRecordingResultCallback();
```

## 获取数采标定 YAML

读取数采转换后的相机标定 YAML（`OB_RAW_DATA_CONVERTED_CAMERA_CALIB_YAML`，4078）或 IMU 标定 YAML（`OB_RAW_DATA_CONVERTED_IMU_CALIB_YAML`，4079）。两者均为只读属性，返回原始 YAML 字节内容，应用层可直接保存为文件。

```c++
// 读取转换后的标定 YAML（只读属性 4078 相机、4079 IMU）。
// 以下以相机标定为例；读取 IMU 标定时将属性替换为 OB_RAW_DATA_CONVERTED_IMU_CALIB_YAML。
std::vector<uint8_t> yaml;
dataAcquisitionDevice->getRawData(
    OB_RAW_DATA_CONVERTED_CAMERA_CALIB_YAML,
    [&](OBDataTranState state, OBDataChunk *chunk) {
        if(static_cast<int>(state) < 0) {
            return;
        }
        if(state == DATA_TRAN_STAT_TRANSFERRING && chunk != nullptr && chunk->data != nullptr) {
            if(chunk->fullDataSize > yaml.size()) {
                yaml.resize(chunk->fullDataSize);
            }
            if(static_cast<uint64_t>(chunk->offset) + chunk->size <= yaml.size()) {
                std::copy(chunk->data, chunk->data + chunk->size, yaml.begin() + chunk->offset);
            }
        }
    });
// 将 yaml 的内容直接保存为文件。
```

## 获取文件信息

查询设备 SD 卡指定路径的文件或目录信息。路径不存在时 `exists` 为 `false`，不抛异常。

```c++
// 获取 SD 卡上的文件信息。
auto info = dataAcquisitionDevice->getSdcardFileInfo("record/test.mp4");
```

## 获取文件列表

列出 SD 卡指定目录下的文件和子目录。`path` 为 SD 卡相对路径，空字符串表示根目录；传入 `true` 可递归列出子目录。

```c++
// 列出指定目录下的文件。
auto files = dataAcquisitionDevice->getSdcardFileList("record", true);
```

## 下载 SD 卡文件

将设备 SD 卡上的文件下载到本地路径，或让设备上传到指定 URL。`async` 为 `true` 时，调用立即返回，传输在后台进行，结果通过回调获取；为 `false`（默认）时，调用会阻塞直到传输完成。

```c++
/**
 * @brief ob_device_download_sdcard_file() 的下载目的类型。
 */
typedef enum {
    OB_SDCARD_DOWNLOAD_TO_LOCAL = 0, /**< 下载到主机本地文件。 */
    OB_SDCARD_DOWNLOAD_TO_URL   = 1, /**< 设备推送到远程 HTTP URL。 */
} OBSdcardDownloadDestination,
    ob_sdcard_download_destination;

// 下载到本地路径。
dataAcquisitionDevice->downloadSdcardFile(
    "record/test.mp4", OB_SDCARD_DOWNLOAD_TO_LOCAL, "D:/downloads/test.mp4");
```

## 删除文件

删除 SD 卡上指定路径的文件或目录。路径不存在时会报错。

```c++
// 删除指定文件或目录。
dataAcquisitionDevice->deleteSdcardFile("record/test.mp4");
```

## 取消文件操作

取消正在进行的文件服务操作，例如下载或上传。可从任意线程调用。

```c++
// 取消当前文件操作。
dataAcquisitionDevice->cancelSdcardFileOperation();
```

## 分片上传

主机侧负责控制设备 SD 卡上大文件的分片上传。流程为：先确认设备是否支持，再获取分片计划、提交已签名的分片，之后可查询进度或取消任务。查询接口会返回一个查询句柄，需保存该句柄才能继续查询上传状态；具体支持的能力取决于固件版本。

```c++
// 判断设备是否支持分片上传。
if(dataAcquisitionDevice->isSdcardMultipartUploadSupported()) {
    // 获取分片计划。
    auto plan = dataAcquisitionDevice->getSdcardMultipartUploadPlan(path);
    // 提交已签名分片。
    auto result = dataAcquisitionDevice->submitSdcardUploadBatch(orderId, path, fileSize, parts, partCount);
    // 查询上传任务；保留 query 句柄以继续查询。
    auto query = dataAcquisitionDevice->querySdcardMultipartUpload(orderId, callback);
    // 取消上传任务。
    dataAcquisitionDevice->cancelSdcardMultipartUpload(orderId);
}
```

## 设置上传任务列表回调

周期性获取 SD 卡上传任务列表。传入空回调可停止订阅，但不会取消已提交的上传任务。

```c++
// 设置上传任务列表回调，周期为 1000 ms。
dataAcquisitionDevice->setSdcardUploadTaskListCallback(
    [](const ob::SdcardUploadTaskListResult &result) {
        // 处理任务列表。
    },
    1000);

// 停止订阅。
dataAcquisitionDevice->setSdcardUploadTaskListCallback(nullptr);
```

## 蓝牙配对

读取设备已保存的蓝牙配对信息，或清除全部配对记录。蓝牙名称不以空字符结尾，需结合 `paired_device_count` 确定有效记录数，并根据各设备的 `name_length` 确定名称的有效字节数。配对记录数量上限由 `OB_BLUETOOTH_PAIRED_DEVICE_MAX_COUNT` 定义。

```c++
/**
 * @brief 蓝牙配对状态。
 */
typedef enum {
    OB_BLUETOOTH_PAIRING_STATE_UNPAIRED = 0, /**< 未存储配对记录。 */
    OB_BLUETOOTH_PAIRING_STATE_VALID    = 1, /**< 已存储配对记录有效。 */
    OB_BLUETOOTH_PAIRING_STATE_INVALID  = 2, /**< 已存储配对记录无效。 */
} OBBluetoothPairingState, ob_bluetooth_pairing_state;

/**
 * @brief 已配对设备的蓝牙名称。
 *
 * @details 名称不以空字符结尾。仅 device_name 中前 name_length 个字节有效。
 */
typedef struct {
    uint16_t name_length;
    uint8_t  device_name[OB_BLUETOOTH_DEVICE_NAME_MAX_SIZE];
} OBBluetoothPairedDevice, ob_bluetooth_paired_device;

/**
 * @brief 解析后的蓝牙配对信息。
 *
 * @details paired_devices[0] 为主设备蓝牙名称，
 *          其余为固件返回顺序中的从设备名称。
 *          在从设备上调用时，paired_devices[0] 为已配对的主设备，
 *          paired_devices[1] 为该从设备自身。
 *          本结构体为 SDK 结果结构体，不是变长的固件载荷。
 */
typedef struct {
    uint8_t                 pairing_state;
    uint8_t                 paired_device_count;
    uint16_t                reserved;
    uint32_t                pairing_time_s;
    OBBluetoothPairedDevice paired_devices[OB_BLUETOOTH_PAIRED_DEVICE_MAX_COUNT];
} OBBluetoothPairingInfo, ob_bluetooth_pairing_info;

// 获取蓝牙配对信息。
auto pairingInfo = dataAcquisitionDevice->getBluetoothPairingInfo();
// 清除蓝牙配对记录。
dataAcquisitionDevice->clearBluetoothPairing();
```

## Wi-Fi 配置

设置或获取设备的 Wi-Fi 名称和密码配置。

```c++
/**
 * @brief EGO 系列设备的 Wi-Fi 配置。
 *
 * 两个字段均为固定长度的以空字符结尾的 UTF-8/ASCII 缓冲区。
 * 设置任一字段前须将该结构体清零，
 * 使未使用的字节以零填充方式传输。
 */
typedef struct {
    char wifi[OB_WIFI_NAME_MAX_SIZE];
    char password[OB_WIFI_PASSWORD_MAX_SIZE];
} OBWifiConfig,
    ob_wifi_config;

// 设置 Wi-Fi 配置。
OBWifiConfig config{};
dataAcquisitionDevice->setWifiConfig(config);
// 获取 Wi-Fi 配置。
auto currentConfig = dataAcquisitionDevice->getWifiConfig();
```

## Wi-Fi 开关

开启或关闭设备端 Wi-Fi 功能，并获取当前开关状态。

```c++
// 开启设备端 Wi-Fi。
dataAcquisitionDevice->setWifiEnabled(true);
// 获取 Wi-Fi 开关状态。
bool wifiEnabled = dataAcquisitionDevice->isWifiEnabled();
```

## 固件日志导出开关

启动或停止固件日志导出。启动后设备会分包推送日志文件，不再需要时应停止导出。

```c++
// 启动固件日志导出。
dataAcquisitionDevice->startFirmwareLogExport(callback);

// 停止固件日志导出。
dataAcquisitionDevice->stopFirmwareLogExport();
```

## 方向键回调

注册方向键事件回调，接收设备 HID 方向键上报。取消订阅有两种方式：传入空回调，或调用清除接口。

```c++
/**
 * @brief 设备上报的 HID 方向键类型。
 */
typedef enum {
    OB_DIRECTION_KEY_NONE    = 0,  /**< 无。 */
    OB_DIRECTION_KEY_MIDDLE  = 1,  /**< 中间键。 */
    OB_DIRECTION_KEY_LEFT    = 2,  /**< 左键。 */
    OB_DIRECTION_KEY_RIGHT   = 3,  /**< 右键。 */
    OB_DIRECTION_KEY_TOP     = 4,  /**< 上键。 */
    OB_DIRECTION_KEY_BOTTOM  = 5,  /**< 下键。 */
    OB_KEY_POWER             = 6,  /**< 电源键。 */
    OB_KEY_VOLUME_UP         = 7,  /**< 音量加键。 */
    OB_KEY_VOLUME_DOWN       = 8,  /**< 音量减键。 */
    OB_KEY_WIFI_HANDLE_START = 20, /**< Wi-Fi 配网开始键。 */
    OB_KEY_WIFI_HANDLE_RESET = 21, /**< Wi-Fi 配网重置键。 */
} OBDirectionKey, ob_direction_key;

/**
 * @brief HID 方向键按压状态。
 */
typedef enum {
    OB_DIRECTION_KEY_STATUS_NONE = 0,     /**< 无。 */
    OB_DIRECTION_KEY_STATUS_SHORT_PRESS,  /**< 短按。 */
    OB_DIRECTION_KEY_STATUS_LONG_PRESS,   /**< 长按。 */
    OB_DIRECTION_KEY_STATUS_DOUBLE_PRESS, /**< 双击。 */
} OBDirectionKeyStatus, ob_direction_key_status;

/**
 * @brief 设备上报的方向键事件信息。
 */
typedef struct {
    OBDirectionKey       key;
    OBDirectionKeyStatus status;
} OBDirectionKeyInfomation, ob_direction_key_infomation;

// 设置方向键回调。
dataAcquisitionDevice->setDirectionKeyCallback([](const OBDirectionKeyInfomation &info) {
    // 处理方向键事件。
});

// 取消订阅。
dataAcquisitionDevice->clearDirectionKeyCallback();
```

## 电池信息回调

注册电池信息回调，接收设备 HID 电池状态上报。取消订阅有两种方式：传入空回调，或调用清除接口。

```c++
/**
 * @brief 通过 HID 上报的电池信息。
 */
typedef struct {
    uint32_t capacity;      /**< 固件上报的电池容量。 */
    uint32_t voltage;       /**< 固件上报的电池电压。 */
    uint8_t  chargingState; /**< 充电状态。1：充电中，0：未充电。 */
    int8_t   temperature;   /**< 固件上报的电池温度。 */
    int8_t   hasBattery;    /**< 是否有电池。1：有电池，0：无电池。 */
} OBBatteryInfo, ob_battery_info;

// 设置电池信息回调。
dataAcquisitionDevice->setBatteryInfoCallback([](const OBBatteryInfo &info) {
    // 处理电池信息。
});

// 取消订阅。
dataAcquisitionDevice->clearBatteryInfoCallback();
```

## EGO 状态

注册 EGO 状态回调以接收 HID 状态上报，也可以直接获取当前状态。状态内容由设备型号和固件决定。

```c++
/**
 * @brief 通过 HID 上报的 EGO 设备工作状态。
 */
typedef enum {
    OB_EGO_WORK_STATE_BOOTING          = 0,  /**< 设备启动中。 */
    OB_EGO_WORK_STATE_SELF_TESTING     = 1,  /**< 设备自检中。 */
    OB_EGO_WORK_STATE_READY            = 2,  /**< 设备就绪。 */
    OB_EGO_WORK_STATE_RECORD_COUNTDOWN = 3,  /**< 录制倒计时中。 */
    OB_EGO_WORK_STATE_RECORDING        = 4,  /**< 设备正在录制。 */
    OB_EGO_WORK_STATE_STOPPING_RECORD  = 5,  /**< 设备正在停止录制。 */
    OB_EGO_WORK_STATE_SAVING           = 6,  /**< 文件打包或保存中。 */
    OB_EGO_WORK_STATE_FW_UPGRADING     = 7,  /**< 固件升级中。 */
    OB_EGO_WORK_STATE_SHUTTING_DOWN    = 8,  /**< 设备关机中。 */
    OB_EGO_WORK_STATE_FAULT            = 9,  /**< 设备处于严重故障状态。 */
    OB_EGO_WORK_STATE_RECORD_SAVED     = 10, /**< 录制文件已成功保存。 */
} OBEgoWorkState, ob_ego_work_state;

/**
 * @brief 通过 HID 上报的 EGO 设备状态标志，可同时置位多个标志。
 */
typedef enum {
    OB_EGO_STATE_NONE             = 0,       /**< 未置位状态标志。 */
    OB_EGO_STATE_EXTERNAL_POWER   = 1U << 0, /**< 已连接外部电源。 */
    OB_EGO_STATE_AUDIO_MUTED      = 1U << 1, /**< 音频已静音。 */
    OB_EGO_STATE_STORAGE_PRESENT  = 1U << 2, /**< 已检测到存储卡。 */
    OB_EGO_STATE_WIFI_CONFIG_MODE = 1U << 3, /**< 设备处于 Wi-Fi 配网模式。 */
    OB_EGO_STATE_WIFI_CONNECTED   = 1U << 4, /**< Wi-Fi 已连接。 */
    OB_EGO_STATE_BLE_CONNECTED    = 1U << 5, /**< BLE 已连接。 */
    OB_EGO_STATE_HOST_CONNECTED   = 1U << 6, /**< 主机已连接。 */
} OBEgoStateFlag, ob_ego_state_flag;

/**
 * @brief 通过 HID 上报的 EGO 设备错误标志，可同时置位多个标志。
 */
typedef enum {
    OB_EGO_ERROR_NONE                 = 0,          /**< 未置位错误标志。 */
    OB_EGO_ERROR_UNKNOWN              = 1ULL << 0,  /**< 未定义的错误。 */
    OB_EGO_ERROR_INTERNAL             = 1ULL << 1,  /**< 内部系统错误。 */
    OB_EGO_ERROR_SELF_TEST            = 1ULL << 2,  /**< 上电自检失败。 */
    OB_EGO_ERROR_CAMERA               = 1ULL << 3,  /**< 相机错误。 */
    OB_EGO_ERROR_IMU                  = 1ULL << 4,  /**< IMU 错误。 */
    OB_EGO_ERROR_SYNC                 = 1ULL << 5,  /**< 同步错误。 */
    OB_EGO_ERROR_MIC                  = 1ULL << 6,  /**< 麦克风错误。 */
    OB_EGO_ERROR_STORAGE_NOT_FOUND    = 1ULL << 7,  /**< 未检测到存储卡。 */
    OB_EGO_ERROR_STORAGE_READ_ONLY    = 1ULL << 8,  /**< 存储卡只读。 */
    OB_EGO_ERROR_STORAGE_LOW_SPACE    = 1ULL << 9,  /**< 存储空间不足。 */
    OB_EGO_ERROR_STORAGE_FULL         = 1ULL << 10, /**< 存储空间已满。 */
    OB_EGO_ERROR_STORAGE_WRITE        = 1ULL << 11, /**< 存储写入错误。 */
    OB_EGO_ERROR_FILE_SAVE            = 1ULL << 12, /**< 文件打包或保存失败。 */
    OB_EGO_ERROR_POWER                = 1ULL << 13, /**< 电源错误。 */
    OB_EGO_ERROR_OVER_TEMP_PROTECTION = 1ULL << 14, /**< 过温保护生效中。 */
    OB_EGO_ERROR_WIFI_CONFIG          = 1ULL << 15, /**< Wi-Fi 配置失败。 */
    OB_EGO_ERROR_WIFI_DISCONNECTED    = 1ULL << 16, /**< Wi-Fi 意外断开。 */
    OB_EGO_ERROR_BLE_DISCONNECTED     = 1ULL << 17, /**< BLE 意外断开。 */
    OB_EGO_ERROR_FW_UPGRADE           = 1ULL << 18, /**< 固件升级失败。 */
    OB_EGO_ERROR_RECORD_ABORTED       = 1ULL << 19, /**< 录制意外中止。 */
    OB_EGO_ERROR_VENC                 = 1ULL << 20, /**< 视频编码错误。 */
    OB_EGO_ERROR_POWER_LOW            = 1ULL << 21, /**< 录制中电量过低（<=20% 或 3.4V）。 */
    OB_EGO_ERROR_POWER_LOW_CRITICAL   = 1ULL << 22, /**< 录制中电量严重不足（<=15% 或 3.3V）。 */
} OBEgoErrorFlag, ob_ego_error_flag;

/**
 * @brief 通过 HID 上报的 EGO 设备状态信息。
 */
typedef struct {
    uint32_t       protocol_version;   /**< 协议版本。 */
    uint32_t       sequence;           /**< 状态包序列号。 */
    OBEgoWorkState work_state;         /**< 当前工作状态。 */
    uint32_t       state_flags;        /**< OBEgoStateFlag 组合值。 */
    uint64_t       error_flags;        /**< OBEgoErrorFlag 组合值。 */
    uint64_t       storage_free_bytes; /**< 剩余存储空间，单位字节。 */
    uint64_t recording_duration_ms;    /**< 最近一次录制结果的时长，单位毫秒。仅当 recording_duration_valid 为 true 时有效。 */
    bool     recording_duration_valid; /**< recording_duration_ms 是否有效。 */
    uint8_t  reserved[7];              /**< 保留字段。 */
} OBEgoStateReport, ob_ego_state_report;

// 设置 EGO 状态回调。
dataAcquisitionDevice->setEgoStateCallback([](const OBEgoStateReport &state) {
    // 处理 EGO 状态。
});

// 获取当前 EGO 状态。
auto state = dataAcquisitionDevice->getEgoState();

// 取消订阅。
dataAcquisitionDevice->clearEgoStateCallback();
```