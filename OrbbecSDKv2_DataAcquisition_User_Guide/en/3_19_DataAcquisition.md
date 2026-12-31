# Data Acquisition Interfaces

## Create the Data Acquisition Device

Adopts an already-created device as a data acquisition device. Ownership of the underlying device handle is transferred to the returned DataAcquisitionDevice, and the supplied device is left in a moved-from state. Only use this for Ego-series devices (Ego / EgoPro / Wrist).

```c++
// Create the data acquisition device
auto dataAcquisitionDevice = ob::DataAcquisitionDevice::fromDevice(device);
```

## Device Name

Sets or reads the persistent user-defined device name.

```c++
// Set the device name
dataAcquisitionDevice->setDeviceUserName("EGO_Device_01");
// Read the current device name
auto name = dataAcquisitionDevice->getDeviceUserName();
```

## Device Model Type

```c++
// Get the device model type
auto modelType = dataAcquisitionDevice->getDeviceModelType();
```

## Set Custom Metadata from JSON File

Sets custom device metadata from a JSON file. The SDK parses and compactly serializes the JSON before sending it to the device. The serialized JSON must not exceed 1000 bytes.

```c++
// Set custom metadata from a JSON file
dataAcquisitionDevice->setCustomMetadataFromJsonFile("metadata.json");
```

## Sync Device External Time

Synchronizes the device clock with an external time source. The time is expressed in microseconds. Intended for Ego-series devices configured as a synchronization secondary for an external master, such as a host application or a motion-capture system.

```c++
// Write the external time in microseconds
uint64_t externalTimeUs = 1700000000000000ULL;
dataAcquisitionDevice->syncDeviceExternalTime(externalTimeUs);
```

## Time Sync Mode

Sets or reads the device time synchronization mode. Available modes are BLE PPS, USB PPS, and TSF.

```c++
// The time sync modes are defined as follows.
/**
 * @brief Device time synchronization source.
 */
typedef enum {
    OB_TIME_SYNC_MODE_BLE_PPS = 1, /**< Bluetooth Low Energy and PPS. */
    OB_TIME_SYNC_MODE_USB_PPS = 2, /**< USB and PPS. */
    OB_TIME_SYNC_MODE_TSF     = 3, /**< Timing Synchronization Function. */
} OBTimeSyncMode, ob_time_sync_mode;

// Set the time sync mode
dataAcquisitionDevice->setTimeSyncMode(OB_TIME_SYNC_MODE_TSF);
// Read the current time sync mode
auto mode = dataAcquisitionDevice->getTimeSyncMode();
```

## IMU-Camera Time Shift Alignment Mode

Sets or reads the time shift alignment mode between the IMU and the camera. The property is readable and writable; the supported values depend on the device.

```c++
// Read the current alignment mode
auto mode = dataAcquisitionDevice->getIntProperty(OB_PROP_IMU_CAMERA_TIME_SHIFT_ALIGN_MODE_INT);
// Set the IMU-camera time shift alignment mode (mode is a value supported by the device)
dataAcquisitionDevice->setIntProperty(OB_PROP_IMU_CAMERA_TIME_SHIFT_ALIGN_MODE_INT, mode);
```

## Set Scheduled Exposure Time

Schedules exposure at a future absolute UTC time. The parameter is the number of microseconds since 1970-01-01T00:00:00Z.

```c++
// Set the scheduled exposure time in Unix epoch microseconds
uint64_t exposureTimeUs = 1700000001000000ULL;
dataAcquisitionDevice->setScheduledExposureTime(exposureTimeUs);
```

## Set Scheduled I-Frame Request Time

Schedules an I-frame request at a future absolute UTC time. The parameter is the number of microseconds since 1970-01-01T00:00:00Z.

```c++
// Set the scheduled I-frame request time in Unix epoch microseconds
uint64_t requestTimeUs = 1700000001000000ULL;
dataAcquisitionDevice->setScheduledIFrameRequestTime(requestTimeUs);
```





## Obtain UTC-TSF Anchor

Reads the UTC-TSF anchor for the current configuration. The returned `utcTsfOffset` is the UTC-to-TSF offset in microseconds.

```c++
// Read the UTC-TSF anchor
OBUtcTsfAnchor anchor = dataAcquisitionDevice->getUtcTsfAnchor();
```

## NTP Server Address

Sets or reads the NTP server IP address used by the device. Only IPv4 or IPv6 address literals are supported; hostnames are not supported.

```c++
// Set the NTP server IP address
dataAcquisitionDevice->setNtpServerIp("192.168.1.100");
// Read the NTP server IP address
auto ip = dataAcquisitionDevice->getNtpServerIp();
```

## NTP Sync Interval

Sets or reads the NTP synchronization interval in seconds.

```c++
// Set the NTP sync interval in seconds
dataAcquisitionDevice->setNtpSyncIntervalSec(60);
// Read the NTP sync interval
auto intervalSec = dataAcquisitionDevice->getNtpSyncIntervalSec();
```

## Multi-Device Sync Configuration

Reads or sets the multi-device synchronization mode and parameters. Read the current configuration before changing the mode and modify only the fields that need to change. The property requires firmware with multi-device synchronization support.

```c++
// Check read and write support
if(dataAcquisitionDevice->isPropertySupported(OB_STRUCT_MULTI_DEVICE_SYNC_CONFIG, OB_PERMISSION_READ)
   && dataAcquisitionDevice->isPropertySupported(OB_STRUCT_MULTI_DEVICE_SYNC_CONFIG, OB_PERMISSION_WRITE)) {
    // Read the current configuration
    auto config = dataAcquisitionDevice->getMultiDeviceSyncConfig();
    // Change only the sync mode
    config.syncMode = OB_MULTI_DEVICE_SYNC_MODE_PRIMARY;
    dataAcquisitionDevice->setMultiDeviceSyncConfig(config);
}
```

## Notify Slave Devices to Start Firmware Upgrade

Notifies slave devices to start firmware upgrade. The property is write only; set it to `true` to trigger the notification.

```c++
// Notify slave devices to start firmware upgrade
dataAcquisitionDevice->setBoolProperty(OB_PROP_MASTER_DEVICE_NOTIFY_SLAVE_UPGRADE_BOOL, true);
```

## Audio Playback

Plays a WAV file through the Ego device speaker. The WAV file must be PCM, mono, 16-bit little-endian, and sampled at 16000 Hz. The call blocks until playback finishes or stopAudioPlayback() is called from another thread. The playback volume is expressed in dB, and its valid range depends on the device model and firmware version.

```c++
// Set the playback volume in dB
dataAcquisitionDevice->setAudioPlaybackVolume(80);
// Play a WAV file
dataAcquisitionDevice->playAudioFile("/path/to/prompt.wav");
// Stop playback from another thread
dataAcquisitionDevice->stopAudioPlayback();
```

## Audio Recording Switch

Sets or reads the audio recording switch for device firmware and host-side recording. Configure it before recording starts. When the switch is `false`, the host application must omit audio from its local recording.

```c++
// Enable audio recording
dataAcquisitionDevice->setFwRecordingAudioEnabled(true);
// Read the audio recording switch
bool enabled = dataAcquisitionDevice->isFwRecordingAudioEnabled();
```

## Depth Recording Switch

Sets or reads the depth recording switch for device firmware and host-side recording. Configure it before recording starts. When the switch is `false`, the host application must omit depth frames from its local recording.

```c++
// Enable depth recording
dataAcquisitionDevice->setFwRecordingDepthEnabled(true);
// Read the depth recording switch
bool enabled = dataAcquisitionDevice->isFwRecordingDepthEnabled();
```





## Device Audio Output Switch

Enables or disables device audio output. The property is readable and writable.

```c++
// Enable device audio output
dataAcquisitionDevice->setBoolProperty(OB_PROP_DEVICE_AUDIO_OUTPUT_ENABLE_BOOL, true);
// Read the current state
auto enabled = dataAcquisitionDevice->getBoolProperty(OB_PROP_DEVICE_AUDIO_OUTPUT_ENABLE_BOOL);
```

## Quality Inspection Switch

Enables or disables generation of quality inspection reports on the device.

```c++
// Enable quality inspection report generation
dataAcquisitionDevice->setBoolProperty(OB_PROP_QUALITY_INSPECTION_ENABLED_BOOL, true);
// Read the current state
auto enabled = dataAcquisitionDevice->getBoolProperty(OB_PROP_QUALITY_INSPECTION_ENABLED_BOOL);
```

## Recording Destination

Sets or reads the recording destination. 0 records to the device SD card; 1 records to the host computer. Set this property before setting the recording action.

```c++
// Set the recording destination to the device SD card
dataAcquisitionDevice->setIntProperty(OB_PROP_RECORDING_DESTINATION_INT, OB_RECORDING_DESTINATION_SD_CARD);
// Read the current recording destination
auto destination = dataAcquisitionDevice->getIntProperty(OB_PROP_RECORDING_DESTINATION_INT);
```

## Recording Action

Executes an action for the selected recording destination. 0 stops and 1 starts; the property is write-only. For the SD card destination this starts or stops recording on the device; for the host destination it plays the device "start recording" or "stop recording" voice prompt. Set the recording destination before setting this property. Starting device-side recording is rejected when the destination is the SD card and a stereo EGO device is in 60 fps preview.

```c++
// Start recording
dataAcquisitionDevice->setIntProperty(OB_PROP_RECORDING_ACTION_INT, OB_RECORDING_ACTION_START);
```

## Firmware Recording Format

Sets or reads the container format used for firmware SD card recording. 0 is MCAP and 1 is MP4. Configure it before starting firmware recording; the property is readable and writable.

```c++
// Set the firmware recording container format to MP4
dataAcquisitionDevice->setIntProperty(OB_PROP_FW_RECORDING_FORMAT_INT, OB_FW_RECORDING_FORMAT_MP4);
// Read the current format
auto format = dataAcquisitionDevice->getIntProperty(OB_PROP_FW_RECORDING_FORMAT_INT);
```

## Firmware Recording Split Duration

Sets or reads the firmware-side recording file split duration in minutes. The property is readable and writable.

```c++
// Set the split duration to 5 minutes
dataAcquisitionDevice->setIntProperty(OB_PROP_FW_RECORDING_FILE_SPLIT_DURATION_MIN_INT, 5);
// Read the current split duration
auto minutes = dataAcquisitionDevice->getIntProperty(OB_PROP_FW_RECORDING_FILE_SPLIT_DURATION_MIN_INT);
```

## Recording Directory

Sets or reads the directory used for firmware SD card recordings. The directory is a UTF-8 Linux-style path and cannot be changed while recording is active.

```c++
// Set the recording directory
dataAcquisitionDevice->setFwRecordingDirectory("/record/custom");
// Read the recording directory
auto directory = dataAcquisitionDevice->getFwRecordingDirectory();
```

## Recording File Name

Sets or reads the file name used for firmware SD card recordings. The file name is a UTF-8 string and cannot be changed while recording is active. Passing an empty string restores the firmware default file name. The maximum length is 480 bytes, or 64 bytes over BLE.

```c++
// Set the recording file name
dataAcquisitionDevice->setFwRecordingFileName("session_001.mp4");
// Read the recording file name
auto fileName = dataAcquisitionDevice->getFwRecordingFileName();
```

## SD Card Unified Recording Storage Switch

Enables or disables unified storage of device-side SD-card recording files. The property is readable and writable.

```c++
// Enable unified storage of SD-card recording files
dataAcquisitionDevice->setBoolProperty(OB_PROP_SD_CARD_RECORDING_UNIFIED_STORAGE_ENABLE_BOOL, true);
// Read the current state
auto enabled = dataAcquisitionDevice->getBoolProperty(OB_PROP_SD_CARD_RECORDING_UNIFIED_STORAGE_ENABLE_BOOL);
```





## Recording Encryption Switch

Sets or reads whether SD card recording encryption is enabled.

```c++
// Enable recording encryption
dataAcquisitionDevice->setSDCardRecordingEncryptionEnabled(true);
// Read the recording encryption switch
bool encrypted = dataAcquisitionDevice->isSDCardRecordingEncryptionEnabled();
```

## Encryption Public Key

Sets or reads the PEM-encoded RSA public key used for SD card recording encryption. The key must be 2048 or 4096 bits.

```c++
// Set the encryption public key
dataAcquisitionDevice->setSDCardRecordingEncryptionPublicKey(publicKeyPem);
// Read the encryption public key
auto currentKey = dataAcquisitionDevice->getSDCardRecordingEncryptionPublicKey();
```

## Button Recording Directory

Sets or reads whether button-triggered recordings use the configured recording directory. When enabled, the button uses the same effective directory as firmware recordings; if no custom directory is configured, the device default is used.

```c++
// Use the configured directory for button recordings
dataAcquisitionDevice->setButtonRecordingUseConfigDir(true);
// Read the button recording directory switch
bool useConfigDir = dataAcquisitionDevice->isButtonRecordingUseConfigDir();
```

## Trigger SD Card Image Capture

Triggers the device to capture an image and save it to the SD card.

```c++
// Trigger SD card image capture
dataAcquisitionDevice->triggerSDCardImageCapture();
```

## Trigger Recording Marker

Triggers a device-side recording task marker.

```c++
// Trigger a recording marker
dataAcquisitionDevice->triggerRecordingTaskMarker();
```

## Obtain Recording Session Result

Queries the device-side result for a recording session. `recordingDuration` is in seconds.

```c++
// Query the recording session result
auto result = dataAcquisitionDevice->getRecordingSessionResult("/record/custom/session_001");
```

## Recording Stream Profile List

Gets or sets the firmware recording profile list used by device-side recording.

```c++
// Get the recording stream profile list
auto profiles = dataAcquisitionDevice->getFwRecordProfileList();
// Set the recording stream profile list
dataAcquisitionDevice->setFwRecordProfileList(profiles);
```

## MCAP Topic List

Gets or sets the custom MCAP topic list used by firmware SD card recording. Passing an empty list clears the custom topic configuration.

```c++
// Get the MCAP topic list
auto topics = dataAcquisitionDevice->getFwRecordMcapTopicList();
// Set the MCAP topic list
dataAcquisitionDevice->setFwRecordMcapTopicList(topics);
```

## Obtain Recording Part List

Gets the part directory names of the most recent firmware recording result.

```c++
// Get the recording part list
auto parts = dataAcquisitionDevice->getFwRecordingPartList();
```

## Recording Result Callback

Sets a callback invoked when a firmware recording result is ready, delivering the recording state, directory, and part list. Passing a null callback or calling clear unsubscribes.

```c++
// Set the recording result callback
dataAcquisitionDevice->setEgoRecordingResultCallback(
    [](const ob::DataAcquisitionDevice::EgoRecordingResult &result) {
        // Handle the recording result
    });

// Unsubscribe
dataAcquisitionDevice->clearEgoRecordingResultCallback();
```

## Obtain Converted Calibration YAML

Reads the converted camera calibration YAML (`OB_RAW_DATA_CONVERTED_CAMERA_CALIB_YAML`, 4078) or IMU calibration YAML (`OB_RAW_DATA_CONVERTED_IMU_CALIB_YAML`, 4079) for data acquisition. Both are read-only properties that return the raw YAML bytes; the application can save the returned data directly to a file.

```c++
// Read the converted calibration YAML (read-only properties: camera 4078, IMU 4079)
// The example below uses the camera property; replace it with OB_RAW_DATA_CONVERTED_IMU_CALIB_YAML to read the IMU calibration YAML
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
// Save the yaml bytes directly to a file
```

## Obtain File Information

Queries a file or directory at the specified path on the device SD card. If the path does not exist, `exists` is `false` and no exception is thrown.

```c++
// Query file information on the SD card
auto info = dataAcquisitionDevice->getSdcardFileInfo("record/test.mp4");
```

## Obtain File List

Lists files and subdirectories under the specified directory on the SD card. `path` is relative to the SD card, and an empty string means the root directory. Pass `true` to list subdirectories recursively.

```c++
// List files in the specified directory
auto files = dataAcquisitionDevice->getSdcardFileList("record", true);
```

## Download SD Card File

Downloads a file from the device SD card to a local path, or lets the device upload it to a specified URL. Set `async` to `true` for background execution; the default is synchronous and blocks until completion.

```c++
/**
 * @brief Destination type for ob_device_download_sdcard_file().
 */
typedef enum {
    OB_SDCARD_DOWNLOAD_TO_LOCAL = 0, /**< Download to a local file on the host machine. */
    OB_SDCARD_DOWNLOAD_TO_URL   = 1, /**< Device pushes to a remote HTTP URL. */
} OBSdcardDownloadDestination,
    ob_sdcard_download_destination;

// Download to a local path
dataAcquisitionDevice->downloadSdcardFile(
    "record/test.mp4", OB_SDCARD_DOWNLOAD_TO_LOCAL, "D:/downloads/test.mp4");
```

## Delete File

Deletes the file or directory at the specified path on the SD card. An error is raised if the path does not exist.

```c++
// Delete the specified file or directory
dataAcquisitionDevice->deleteSdcardFile("record/test.mp4");
```

## Cancel File Operation

Cancels the in-progress SD card file-service operation, such as a download or upload. Safe to call from any thread.

```c++
// Cancel the current file operation
dataAcquisitionDevice->cancelSdcardFileOperation();
```

## Multipart Upload

Multipart upload lets the host control the upload of a large file from the device SD card: check support, obtain the multipart plan, submit the signed parts, and query or cancel the upload task. Keep the returned query handle to continue querying. The exact capability depends on the firmware version.

```c++
// Check whether multipart upload is supported
if(dataAcquisitionDevice->isSdcardMultipartUploadSupported()) {
    // Get the multipart plan
    auto plan = dataAcquisitionDevice->getSdcardMultipartUploadPlan(path);
    // Submit the signed parts
    auto result = dataAcquisitionDevice->submitSdcardUploadBatch(orderId, path, fileSize, parts, partCount);
    // Query the upload task; keep the query handle to continue querying
    auto query = dataAcquisitionDevice->querySdcardMultipartUpload(orderId, callback);
    // Cancel the upload task
    dataAcquisitionDevice->cancelSdcardMultipartUpload(orderId);
}
```

## Set Upload Task List Callback

Periodically queries the SD card upload task list. Pass a null callback to stop monitoring; this does not cancel uploads already submitted.

```c++
// Set the upload task list callback with an interval of 1000 ms
dataAcquisitionDevice->setSdcardUploadTaskListCallback(
    [](const ob::SdcardUploadTaskListResult &result) {
        // Handle the task list
    },
    1000);

// Stop monitoring
dataAcquisitionDevice->setSdcardUploadTaskListCallback(nullptr);
```

## Bluetooth Pairing

Gets the device's Bluetooth pairing information, or clears all pairing records. Bluetooth names are not null-terminated; use `paired_device_count` and each device's `name_length` to read valid records. The maximum number of paired device records is defined by `OB_BLUETOOTH_PAIRED_DEVICE_MAX_COUNT`.

```c++
/**
 * @brief Bluetooth pairing state.
 */
typedef enum {
    OB_BLUETOOTH_PAIRING_STATE_UNPAIRED = 0, /**< No pairing records are stored. */
    OB_BLUETOOTH_PAIRING_STATE_VALID    = 1, /**< Stored pairing records are valid. */
    OB_BLUETOOTH_PAIRING_STATE_INVALID  = 2, /**< Stored pairing records are invalid. */
} OBBluetoothPairingState, ob_bluetooth_pairing_state;

/**
 * @brief A paired device Bluetooth name.
 *
 * @details The name is not null terminated. Only the first name_length bytes in device_name are valid.
 */
typedef struct {
    uint16_t name_length;
    uint8_t  device_name[OB_BLUETOOTH_DEVICE_NAME_MAX_SIZE];
} OBBluetoothPairedDevice, ob_bluetooth_paired_device;

/**
 * @brief Parsed Bluetooth pairing information.
 *
 * @details paired_devices[0] is the main Ego device Bluetooth name. The
 * remaining entries are slave device names in the order returned by firmware.
 * When this API is used on a slave device, paired_devices[0] is the paired Ego
 * main device and paired_devices[1] is that slave device itself. This is an
 * SDK result structure, not the variable-length firmware payload.
 */
typedef struct {
    uint8_t                 pairing_state;
    uint8_t                 paired_device_count;
    uint16_t                reserved;
    uint32_t                pairing_time_s;
    OBBluetoothPairedDevice paired_devices[OB_BLUETOOTH_PAIRED_DEVICE_MAX_COUNT];
} OBBluetoothPairingInfo, ob_bluetooth_pairing_info;

// Get the Bluetooth pairing information
auto pairingInfo = dataAcquisitionDevice->getBluetoothPairingInfo();
// Clear all Bluetooth pairing records
dataAcquisitionDevice->clearBluetoothPairing();
```

## Wi-Fi Configuration

Sets or reads the Wi-Fi name and password on the device.

```c++
/**
 * @brief Wi-Fi configuration for Ego-series devices.
 *
 * Both fields are fixed-size, null-terminated UTF-8/ASCII buffers. Initialize
 * this structure to zero before setting either field so that unused bytes are
 * transmitted as zero padding.
 */
typedef struct {
    char wifi[OB_WIFI_NAME_MAX_SIZE];
    char password[OB_WIFI_PASSWORD_MAX_SIZE];
} OBWifiConfig,
    ob_wifi_config;

// Set the Wi-Fi configuration
OBWifiConfig config{};
dataAcquisitionDevice->setWifiConfig(config);
// Read the Wi-Fi configuration
auto currentConfig = dataAcquisitionDevice->getWifiConfig();
```

## Wi-Fi Switch

Enables or disables the device-side Wi-Fi function and reads the current state.

```c++
// Enable device-side Wi-Fi
dataAcquisitionDevice->setWifiEnabled(true);
// Read the Wi-Fi switch state
bool wifiEnabled = dataAcquisitionDevice->isWifiEnabled();
```

## Firmware Log Export Switch

Starts or stops firmware log export. After export starts, the device pushes log files in packets; stop the export when it is no longer needed.

```c++
// Start firmware log export
dataAcquisitionDevice->startFirmwareLogExport(callback);

// Stop firmware log export
dataAcquisitionDevice->stopFirmwareLogExport();
```

## Direction Key Callback

Sets a callback to receive HID direction-key events from the device. Passing a null callback or calling clear unsubscribes.

```c++
/**
 * @brief HID direction key type reported by the device.
 */
typedef enum {
    OB_DIRECTION_KEY_NONE    = 0,
    OB_DIRECTION_KEY_MIDDLE  = 1,
    OB_DIRECTION_KEY_LEFT    = 2,
    OB_DIRECTION_KEY_RIGHT   = 3,
    OB_DIRECTION_KEY_TOP     = 4,
    OB_DIRECTION_KEY_BOTTOM  = 5,
    OB_KEY_POWER             = 6,
    OB_KEY_VOLUME_UP         = 7,
    OB_KEY_VOLUME_DOWN       = 8,
    OB_KEY_WIFI_HANDLE_START = 20,
    OB_KEY_WIFI_HANDLE_RESET = 21,
} OBDirectionKey, ob_direction_key;

/**
 * @brief HID direction key press status.
 */
typedef enum {
    OB_DIRECTION_KEY_STATUS_NONE = 0,
    OB_DIRECTION_KEY_STATUS_SHORT_PRESS,
    OB_DIRECTION_KEY_STATUS_LONG_PRESS,
    OB_DIRECTION_KEY_STATUS_DOUBLE_PRESS,
} OBDirectionKeyStatus, ob_direction_key_status;

/**
 * @brief Direction key event information reported by the device.
 */
typedef struct {
    OBDirectionKey       key;
    OBDirectionKeyStatus status;
} OBDirectionKeyInfomation, ob_direction_key_infomation;

// Set the direction key callback
dataAcquisitionDevice->setDirectionKeyCallback([](const OBDirectionKeyInfomation &info) {
    // Handle the direction key event
});

// Unsubscribe
dataAcquisitionDevice->clearDirectionKeyCallback();
```

## Battery Info Callback

Sets a callback to receive HID battery reports from the device. Passing a null callback or calling clear unsubscribes.

```c++
/**
 * @brief Battery information reported through HID.
 */
typedef struct {
    uint32_t capacity;      /**< Battery capacity reported by firmware. */
    uint32_t voltage;       /**< Battery voltage reported by firmware. */
    uint8_t  chargingState; /**< Charging state. 1: charging, 0: not charging. */
    int8_t   temperature;   /**< Battery temperature reported by firmware. */
    int8_t   hasBattery;    /**< Battery presence. 1: battery present, 0: no battery. */
} OBBatteryInfo, ob_battery_info;

// Set the battery info callback
dataAcquisitionDevice->setBatteryInfoCallback([](const OBBatteryInfo &info) {
    // Handle the battery info
});

// Unsubscribe
dataAcquisitionDevice->clearBatteryInfoCallback();
```

## Ego State

Sets a callback to receive Ego HID state reports, or reads the current state directly. The state content depends on the device model and firmware.

```c++
/**
 * @brief Ego device work state reported through HID.
 */
typedef enum {
    OB_EGO_WORK_STATE_BOOTING          = 0,  /**< Device is booting. */
    OB_EGO_WORK_STATE_SELF_TESTING     = 1,  /**< Device self-test is running. */
    OB_EGO_WORK_STATE_READY            = 2,  /**< Device is ready. */
    OB_EGO_WORK_STATE_RECORD_COUNTDOWN = 3,  /**< Recording countdown is in progress. */
    OB_EGO_WORK_STATE_RECORDING        = 4,  /**< Device is recording. */
    OB_EGO_WORK_STATE_STOPPING_RECORD  = 5,  /**< Device is stopping recording. */
    OB_EGO_WORK_STATE_SAVING           = 6,  /**< File packaging or saving is in progress. */
    OB_EGO_WORK_STATE_FW_UPGRADING     = 7,  /**< Firmware upgrade is in progress. */
    OB_EGO_WORK_STATE_SHUTTING_DOWN    = 8,  /**< Device is shutting down. */
    OB_EGO_WORK_STATE_FAULT            = 9,  /**< Device is in a severe fault state. */
    OB_EGO_WORK_STATE_RECORD_SAVED     = 10, /**< Recording file has been saved successfully. */
} OBEgoWorkState, ob_ego_work_state;

/**
 * @brief Ego device state flags reported through HID. Multiple flags can be set at the same time.
 */
typedef enum {
    OB_EGO_STATE_NONE             = 0,       /**< No state flag is set. */
    OB_EGO_STATE_EXTERNAL_POWER   = 1U << 0, /**< External power is connected. */
    OB_EGO_STATE_AUDIO_MUTED      = 1U << 1, /**< Audio is muted. */
    OB_EGO_STATE_STORAGE_PRESENT  = 1U << 2, /**< Storage card is detected. */
    OB_EGO_STATE_WIFI_CONFIG_MODE = 1U << 3, /**< Device is in Wi-Fi configuration mode. */
    OB_EGO_STATE_WIFI_CONNECTED   = 1U << 4, /**< Wi-Fi is connected. */
    OB_EGO_STATE_BLE_CONNECTED    = 1U << 5, /**< BLE is connected. */
    OB_EGO_STATE_HOST_CONNECTED   = 1U << 6, /**< Host is connected. */
} OBEgoStateFlag, ob_ego_state_flag;

/**
 * @brief Ego device error flags reported through HID. Multiple flags can be set at the same time.
 */
typedef enum {
    OB_EGO_ERROR_NONE                 = 0,          /**< No error flag is set. */
    OB_EGO_ERROR_UNKNOWN              = 1ULL << 0,  /**< Undefined error. */
    OB_EGO_ERROR_INTERNAL             = 1ULL << 1,  /**< Internal system error. */
    OB_EGO_ERROR_SELF_TEST            = 1ULL << 2,  /**< Power-on self-test failed. */
    OB_EGO_ERROR_CAMERA               = 1ULL << 3,  /**< Camera error. */
    OB_EGO_ERROR_IMU                  = 1ULL << 4,  /**< IMU error. */
    OB_EGO_ERROR_SYNC                 = 1ULL << 5,  /**< Synchronization error. */
    OB_EGO_ERROR_MIC                  = 1ULL << 6,  /**< Microphone error. */
    OB_EGO_ERROR_STORAGE_NOT_FOUND    = 1ULL << 7,  /**< Storage card is not detected. */
    OB_EGO_ERROR_STORAGE_READ_ONLY    = 1ULL << 8,  /**< Storage card is read-only. */
    OB_EGO_ERROR_STORAGE_LOW_SPACE    = 1ULL << 9,  /**< Storage space is low. */
    OB_EGO_ERROR_STORAGE_FULL         = 1ULL << 10, /**< Storage space is full. */
    OB_EGO_ERROR_STORAGE_WRITE        = 1ULL << 11, /**< Storage write error. */
    OB_EGO_ERROR_FILE_SAVE            = 1ULL << 12, /**< File packaging or saving failed. */
    OB_EGO_ERROR_POWER                = 1ULL << 13, /**< Power error. */
    OB_EGO_ERROR_OVER_TEMP_PROTECTION = 1ULL << 14, /**< Over-temperature protection is active. */
    OB_EGO_ERROR_WIFI_CONFIG          = 1ULL << 15, /**< Wi-Fi configuration failed. */
    OB_EGO_ERROR_WIFI_DISCONNECTED    = 1ULL << 16, /**< Wi-Fi disconnected unexpectedly. */
    OB_EGO_ERROR_BLE_DISCONNECTED     = 1ULL << 17, /**< BLE disconnected unexpectedly. */
    OB_EGO_ERROR_FW_UPGRADE           = 1ULL << 18, /**< Firmware upgrade failed. */
    OB_EGO_ERROR_RECORD_ABORTED       = 1ULL << 19, /**< Recording aborted unexpectedly. */
    OB_EGO_ERROR_VENC                 = 1ULL << 20, /**< Video encoder error. */
    OB_EGO_ERROR_POWER_LOW            = 1ULL << 21, /**< Battery level is low during recording (<=20% or 3.4V). */
    OB_EGO_ERROR_POWER_LOW_CRITICAL   = 1ULL << 22, /**< Battery level is critical during recording (<=15% or 3.3V). */
} OBEgoErrorFlag, ob_ego_error_flag;

/**
 * @brief Ego device state information reported through HID.
 */
typedef struct {
    uint32_t       protocol_version;   /**< Protocol version. */
    uint32_t       sequence;           /**< State packet sequence number. */
    OBEgoWorkState work_state;         /**< Current work state. */
    uint32_t       state_flags;        /**< Combined value of @ref OBEgoStateFlag. */
    uint64_t       error_flags;        /**< Combined value of @ref OBEgoErrorFlag. */
    uint64_t       storage_free_bytes; /**< Free storage space in bytes. */
    uint64_t recording_duration_ms;    /**< Duration of the most recent recording result in milliseconds. Valid only when recording_duration_valid is true. */
    bool     recording_duration_valid; /**< Whether recording_duration_ms is valid. */
    uint8_t  reserved[7];              /**< Reserved for future use. */
} OBEgoStateReport, ob_ego_state_report;

// Set the Ego state callback
dataAcquisitionDevice->setEgoStateCallback([](const OBEgoStateReport &state) {
    // Handle the Ego state
});

// Read the current Ego state
auto state = dataAcquisitionDevice->getEgoState();

// Unsubscribe
dataAcquisitionDevice->clearEgoStateCallback();
```