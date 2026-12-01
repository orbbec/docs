# 数据采集接口

## 质量报告导出开关

用于启动或停止质量报告导出。回调在 SDK 工作线程触发，参数仅在回调期间有效，请勿在回调中调用设备 API。在同一个设备句柄上启动新的导出前须先停止；停止时可能阻塞等待设备 I/O。

```c++
ob_quality_report_packet_callback callback = onQualityReportPacket;
// 启动质量报告导出。
dataAcquisitionDevice->startQualityReportExport(callback);

// 停止质量报告导出。
dataAcquisitionDevice->stopQualityReportExport();
```
## 创建数据采集设备

将已创建的设备接管为数采设备。底层设备句柄的所有权转移给返回的 DataAcquisitionDevice，传入的 device 处于移出状态。仅适用于 EGO 系列设备（Ego / EgoPro / Wrist）。

```c++
// 创建数采设备。
auto dataAcquisitionDevice = ob::DataAcquisitionDevice::fromDevice(device);
```

## 同步设备外部时间

将设备时钟与外部时间源同步，时间单位为微秒。适用于作为同步从设备、由外部主控（如主机应用或动捕系统）对齐时钟的 EGO 系列设备。

```c++
// 写入外部时间，单位为微秒。
uint64_t externalTimeUs = 1700000000000000ULL;
dataAcquisitionDevice->syncDeviceExternalTime(externalTimeUs);
```

## 时间同步模式

设置或读取设备的时间同步模式。可选模式为 BLE PPS、USB PPS 和 TSF。

```c++
// 设置时间同步模式。
dataAcquisitionDevice->setTimeSyncMode(OB_TIME_SYNC_MODE_TSF);
// 读取当前时间同步模式。
auto mode = dataAcquisitionDevice->getTimeSyncMode();
```

## 设置定时曝光时间

按未来的绝对 UTC 时间预约曝光，参数为 Unix epoch 微秒。设备需要在指定时间到达前保持运行，并支持定时曝光属性。

```c++
// 设置定时曝光时间，单位为 Unix epoch 微秒。
uint64_t exposureTimeUs = 1700000001000000ULL;
dataAcquisitionDevice->setScheduledExposureTime(exposureTimeUs);
```

## 获取 UTC-TSF 时间锚点

用于读取当前配置下的 UTC 到 TSF 时间锚点，将设备内部时间戳转换到统一时间基准。

```c++
// 读取 UTC-TSF 时间锚点。
OBUtcTsfAnchor anchor = dataAcquisitionDevice->getUtcTsfAnchor();
```

## NTP 服务器地址

设置或读取设备使用的 NTP 服务器地址，支持 IPv4 或 IPv6 字符串，不支持域名。

```c++
// 设置 NTP 服务器地址。
dataAcquisitionDevice->setNtpServerIp("ntp.example.com");
// 读取 NTP 服务器地址。
auto ip = dataAcquisitionDevice->getNtpServerIp();
```

## NTP 同步间隔

设置或读取 NTP 同步间隔，单位为秒。间隔不能为负数。

```c++
// 设置 NTP 同步间隔，单位为秒。
dataAcquisitionDevice->setNtpSyncIntervalSec(60);
// 读取 NTP 同步间隔。
auto intervalSec = dataAcquisitionDevice->getNtpSyncIntervalSec();
```

## 音频播放

用于通过设备扬声器播放 WAV 文件。WAV 文件需为 PCM、单声道、16-bit 小端、16000 Hz。播放调用会阻塞至播放完成，也可从其他线程调用停止接口结束播放。播放音量单位为 dB，有效范围与设备型号和固件版本相关。

```c++
// 设置播放音量，单位是dB。
dataAcquisitionDevice->setAudioPlaybackVolume(80);
// 播放 WAV 文件。
dataAcquisitionDevice->playAudioFile("/path/to/prompt.wav");

// 从其他线程调用以停止播放。
dataAcquisitionDevice->stopAudioPlayback();
```

## 分片上传

分片上传由主机侧控制设备 SD 卡上的大文件上传流程：先判断设备是否支持，再获取分片计划、提交已签名分片，并可查询或取消上传任务，查询接口返回的句柄需保留，才能继续查询；具体能力受固件版本限制。

```c++
// 判断设备是否支持分片上传。
if(dataAcquisitionDevice->isSdcardMultipartUploadSupported()) {
    // 获取分片计划。
    auto plan   = dataAcquisitionDevice->getSdcardMultipartUploadPlan(path);
    // 提交已签名分片。
    auto result = dataAcquisitionDevice->submitSdcardUploadBatch(orderId, path, fileSize, parts, partCount);
    // 查询上传任务；保留 query 句柄以继续查询。
    auto query  = dataAcquisitionDevice->querySdcardMultipartUpload(orderId, callback);

    // 取消上传任务。
    dataAcquisitionDevice->cancelSdcardMultipartUpload(orderId);
}
```

## 获取文件信息

用于查询设备 SD 卡上指定路径的文件或目录信息。路径不存在时 exists 为 false。

```c++
// 获取 SD 卡上的文件信息。
auto info = dataAcquisitionDevice->getSdcardFileInfo("/record/test.mp4");
```

## 获取文件列表

用于列出 SD 卡指定目录下的文件和子目录。path 为 SD 卡相对路径，空字符串表示根目录；传入 true 可递归列出子目录。

```c++
// 列出指定目录下的文件。
auto files = dataAcquisitionDevice->getSdcardFileList("/record", true);
```

## 下载 SD 卡文件

用于将设备 SD 卡上的文件下载到本地路径，或让设备上传到指定 URL。async 为 true 时异步执行，默认同步阻塞。

```c++
// 下载到本地路径。
dataAcquisitionDevice->downloadSdcardFile(
    "/record/test.mp4", OB_SDCARD_DOWNLOAD_TO_LOCAL, "D:/downloads/test.mp4");
```

## 设置上传任务列表回调

用于周期性获取 SD 卡上传任务列表。传入空回调可停止订阅，但不会取消已提交的上传任务。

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

## 删除文件

用于删除 SD 卡上的指定文件或目录，路径不存在时会报错。

```c++
// 删除指定文件或目录。
dataAcquisitionDevice->deleteSdcardFile("/record/test.mp4");
```

## 取消文件操作

用于取消当前正在进行的文件服务操作，例如下载或上传任务。

```c++
// 取消当前文件操作。
dataAcquisitionDevice->cancelSdcardFileOperation();
```

## 音频录制开关

设置或读取设备端固件录制与主机侧录制是否包含音频。进行主机侧录制时，应用应根据该开关决定是否写入音频轨。

```c++
// 开启音频录制。
dataAcquisitionDevice->setFwRecordingAudioEnabled(true);
// 读取音频录制开关。
bool enabled = dataAcquisitionDevice->isFwRecordingAudioEnabled();
```

## 录制目录

设置或读取固件录制的 SD 卡目录。目录使用 UTF-8 编码的 Linux 风格路径；录制进行中时不能修改。

```c++
// 设置录制目录。
dataAcquisitionDevice->setFwRecordingDirectory("/record/custom");
// 读取录制目录。
auto directory = dataAcquisitionDevice->getFwRecordingDirectory();
```

## 录制文件名

设置或读取固件录制使用的文件名。部分型号或固件版本可能不支持自定义文件名。

```c++
// 设置录制文件名。
dataAcquisitionDevice->setFwRecordingFileName("session_001.mp4");
// 读取录制文件名。
auto fileName = dataAcquisitionDevice->getFwRecordingFileName();
```

## 录制加密开关

设置或读取 SD 卡录制文件的加密开关。

```c++
// 开启录制加密。
dataAcquisitionDevice->setSDCardRecordingEncryptionEnabled(true);
// 读取录制加密开关。
bool encrypted = dataAcquisitionDevice->isSDCardRecordingEncryptionEnabled();
```

## 加密公钥

设置或读取 SD 卡录制加密使用的 PEM 格式公钥。公钥长度受设备协议限制。

```c++
// 设置加密公钥。
dataAcquisitionDevice->setSDCardRecordingEncryptionPublicKey(publicKeyPem);
// 读取加密公钥。
auto currentKey = dataAcquisitionDevice->getSDCardRecordingEncryptionPublicKey();
```

## 按键录制目录

设置或读取按键触发录制时是否使用已配置的录制目录。开启后，按键录制与固件录制使用同一有效目录。

```c++
// 开启按键录制使用已配置目录。
dataAcquisitionDevice->setButtonRecordingUseConfigDir(true);
// 读取按键录制目录开关。
bool useConfigDir = dataAcquisitionDevice->isButtonRecordingUseConfigDir();
```

## 触发 SD 卡抓拍

用于触发设备将当前图像抓拍并保存到 SD 卡。

```c++
// 触发 SD 卡抓拍。
dataAcquisitionDevice->triggerSDCardImageCapture();
```

## 触发录制标记

用于在录制过程中写入一个标记点，便于后续回放或数据检索。该能力通常需要较新的固件版本。

```c++
// 写入录制标记。
dataAcquisitionDevice->triggerRecordingTaskMarker();
```

## 获取录制会话结果

用于按录制任务目录查询设备侧保存的录制结果，例如录制时长和任务状态。

```c++
// 查询录制会话结果。
auto result = dataAcquisitionDevice->getRecordingSessionResult("/record/custom/session_001");
```

## 录制流配置列表

读取或设置固件录制的流配置列表。设置后，设备端录制会按照该列表选择记录的数据流。

```c++
// 读取录制流配置列表。
auto profiles = dataAcquisitionDevice->getFwRecordProfileList();
// 设置录制流配置列表。
dataAcquisitionDevice->setFwRecordProfileList(profiles);
```

## MCAP Topic 列表

读取或设置固件录制的 MCAP topic 映射。传入空列表可清除自定义 topic 配置。

```c++
// 读取 MCAP topic 列表。
auto topics = dataAcquisitionDevice->getFwRecordMcapTopicList();
// 设置 MCAP topic 列表。
dataAcquisitionDevice->setFwRecordMcapTopicList(topics);
```

## 获取录制分片列表

用于读取最近一次固件录制结果中的分片目录名。

```c++
// 读取录制分片列表。
auto parts = dataAcquisitionDevice->getFwRecordingPartList();
```

## 从 JSON 文件设置自定义元数据

用于从 JSON 文件读取自定义元数据并写入设备。SDK 会解析并压缩 JSON，序列化后的内容不能超过 1000 字节。

```c++
// 从 JSON 文件设置自定义元数据。
dataAcquisitionDevice->setCustomMetadataFromJsonFile("metadata.json");
```

## 设备名称

设置或读取用户自定义的设备名称，该名称会持久保存在设备上。

```c++
// 设置设备名称。
dataAcquisitionDevice->setDeviceUserName("EGO-Lab-01");
// 读取设备名称。
auto name = dataAcquisitionDevice->getDeviceUserName();
```

## 获取设备型号

用于读取设备型号字符串。

```c++
// 读取设备型号。
auto model = dataAcquisitionDevice->getDeviceModelType();
```

## 蓝牙配对

读取设备已保存的蓝牙配对信息，或清除全部配对记录。蓝牙名称不是以空字符结尾，需结合长度字段读取。

```c++
// 读取蓝牙配对信息。
auto pairingInfo = dataAcquisitionDevice->getBluetoothPairingInfo();
// 清除蓝牙配对记录。
dataAcquisitionDevice->clearBluetoothPairing();
```

## Wi-Fi 配置

设置或读取设备的 Wi-Fi 名称和密码配置。

```c++
// 设置 Wi-Fi 配置。
OBWifiConfig config{};
dataAcquisitionDevice->setWifiConfig(config);
// 读取 Wi-Fi 配置。
auto currentConfig = dataAcquisitionDevice->getWifiConfig();
```

## Wi-Fi 开关

开启或关闭设备端 Wi-Fi 功能，并读取当前开关状态。

```c++
// 开启设备端 Wi-Fi。
dataAcquisitionDevice->setWifiEnabled(true);
// 读取 Wi-Fi 开关状态。
bool wifiEnabled = dataAcquisitionDevice->isWifiEnabled();
```

## 固件日志导出开关

用于启动或停止固件日志导出。启动后设备会分包推送日志文件，不再需要时应停止导出。

```c++
// 启动固件日志导出。
dataAcquisitionDevice->startFirmwareLogExport(callback);

// 停止固件日志导出。
dataAcquisitionDevice->stopFirmwareLogExport();
```

## 方向键回调

用于注册方向键事件回调，接收设备 HID 方向键上报。传入空回调或调用清除接口可取消订阅。

```c++
// 设置方向键回调。
dataAcquisitionDevice->setDirectionKeyCallback([](const OBDirectionKeyInfomation &info) {
    // 处理方向键事件。
});

// 取消订阅。
dataAcquisitionDevice->clearDirectionKeyCallback();
```

## 电池信息回调

用于注册电池信息回调，接收设备 HID 电池状态上报。传入空回调或调用清除接口可取消订阅。

```c++
// 设置电池信息回调。
dataAcquisitionDevice->setBatteryInfoCallback([](const OBBatteryInfo &info) {
    // 处理电池信息。
});

// 取消订阅。
dataAcquisitionDevice->clearBatteryInfoCallback();
```

## EGO 状态

用于注册 EGO 状态回调以接收 HID 状态上报，也可以直接读取当前状态。状态内容由设备型号和固件决定。

```c++
// 设置 EGO 状态回调。
dataAcquisitionDevice->setEgoStateCallback([](const OBEgoStateReport &state) {
    // 处理 EGO 状态。
});

// 读取当前 EGO 状态。
auto state = dataAcquisitionDevice->getEgoState();

// 取消订阅。
dataAcquisitionDevice->clearEgoStateCallback();
```

## 录制结果回调

用于注册固件录制结果回调，接收录制完成后的状态、录制目录和分片列表。传入空回调或调用清除接口可取消订阅。

```c++
// 设置录制结果回调。
dataAcquisitionDevice->setEgoRecordingResultCallback(
    [](const ob::DataAcquisitionDevice::EgoRecordingResult &result) {
        // 处理录制结果。
    });

// 取消订阅。
dataAcquisitionDevice->clearEgoRecordingResultCallback();
```
