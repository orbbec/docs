# Data Acquisition Interfaces

## Quality Report Export Switch

Starts or stops quality report export. The callback runs on an SDK worker thread; pointers are valid only during the callback. Do not throw exceptions or call device APIs from it. Call stop before starting another export on the same device handle. Stop may wait for device I/O.

```c++
ob_quality_report_packet_callback callback = onQualityReportPacket;
// Start quality report export
dataAcquisitionDevice->startQualityReportExport(callback);

// Stop quality report export
dataAcquisitionDevice->stopQualityReportExport();
```
## Create the Data Acquisition Device

Adopts an already-created device as a data acquisition device. Ownership of the underlying device handle is transferred to the returned DataAcquisitionDevice, and the supplied device is left in a moved-from state. Only use this for EGO-series devices (Ego / EgoPro / Wrist).

```c++
// Create the data acquisition device
auto dataAcquisitionDevice = ob::DataAcquisitionDevice::fromDevice(device);
```

## Sync Device External Time

Synchronizes the device clock with an external time source. The time is expressed in microseconds. Intended for EGO-series devices configured as a synchronization secondary for an external master, such as a host application or a motion-capture system.

```c++
// Write the external time in microseconds
uint64_t externalTimeUs = 1700000000000000ULL;
dataAcquisitionDevice->syncDeviceExternalTime(externalTimeUs);
```

## Time Sync Mode

Sets or reads the device time synchronization mode. Available modes are BLE PPS, USB PPS, and TSF.

```c++
// Set the time sync mode
dataAcquisitionDevice->setTimeSyncMode(OB_TIME_SYNC_MODE_TSF);
// Read the current time sync mode
auto mode = dataAcquisitionDevice->getTimeSyncMode();
```

## Set Scheduled Exposure Time

Schedules exposure at a future absolute UTC time. The parameter is expressed in Unix epoch microseconds. The device must remain running before the scheduled time and must support the scheduled exposure property.

```c++
// Set the scheduled exposure time in Unix epoch microseconds
uint64_t exposureTimeUs = 1700000001000000ULL;
dataAcquisitionDevice->setScheduledExposureTime(exposureTimeUs);
```

## Obtain the UTC-TSF Anchor

Reads the current UTC-to-TSF time anchor to convert device timestamps to a common time base.

```c++
// Read the UTC-TSF anchor
OBUtcTsfAnchor anchor = dataAcquisitionDevice->getUtcTsfAnchor();
```

## NTP Server IP

Sets or reads the NTP server address used by the device. Both IPv4 and IPv6 address strings are supported.

```c++
// Set the NTP server address
dataAcquisitionDevice->setNtpServerIp("ntp.example.com");
// Read the NTP server address
auto ip = dataAcquisitionDevice->getNtpServerIp();
```

## NTP Sync Interval

Sets or reads the NTP synchronization interval in seconds. The interval must not be negative.

```c++
// Set the NTP sync interval in seconds
dataAcquisitionDevice->setNtpSyncIntervalSec(60);
// Read the NTP sync interval
auto intervalSec = dataAcquisitionDevice->getNtpSyncIntervalSec();
```

## Audio Playback

Plays a WAV file through the device speaker. The WAV file must be PCM, mono, 16-bit little-endian, and sampled at 16000 Hz. The call blocks until playback finishes or the stop interface is called from another thread.

```c++
// Set the playback volume
dataAcquisitionDevice->setAudioPlaybackVolume(80);
// Play the WAV file
dataAcquisitionDevice->playAudioFile("/path/to/prompt.wav");

// Call from another thread to stop playback
dataAcquisitionDevice->stopAudioPlayback();
```

## Multipart Upload

Multipart upload lets the host control a large-file upload: check support, obtain the upload plan, submit signed parts, and query or cancel the upload task. The exact capability depends on the firmware version.

```c++
// Check whether multipart upload is supported
if(dataAcquisitionDevice->isSdcardMultipartUploadSupported()) {
    // Obtain the upload plan
    auto plan   = dataAcquisitionDevice->getSdcardMultipartUploadPlan(path);
    // Submit the parts
    auto result = dataAcquisitionDevice->submitSdcardUploadBatch(orderId, path, fileSize, parts, partCount);
    // Query the upload task
    auto query  = dataAcquisitionDevice->querySdcardMultipartUpload(orderId, callback);

    // Cancel the upload task
    dataAcquisitionDevice->cancelSdcardMultipartUpload(orderId);
}
```

## Obtain File Info

Reads information about a specified file on the SD card, such as the file size and modification time.

```c++
// Read file information
auto info = dataAcquisitionDevice->getSdcardFileInfo("/record/test.mp4");
```

## Obtain File List

Lists files in a specified directory on the SD card. Pass `true` to include files in subdirectories.

```c++
// List files in the specified directory
auto files = dataAcquisitionDevice->getSdcardFileList("/record", true);
```

## Download SD Card File

Downloads a file from the device SD card to a local path, or asks the device to upload it to a specified URL. The progress callback is optional. Pass `async = true` to run the download asynchronously.

```c++
// Download to a local path
dataAcquisitionDevice->downloadSdcardFile(
    "/record/test.mp4", OB_SDCARD_DOWNLOAD_TO_LOCAL, "D:/downloads/test.mp4");
```

## Set Upload Task List Callback

Periodically obtains the SD-card upload task list. Pass an empty callback to stop the subscription.

```c++
// Set the upload task list callback with a 1000 ms interval
dataAcquisitionDevice->setSdcardUploadTaskListCallback(
    [](const ob::SdcardUploadTaskListResult &result) {
        // Handle the task list
    },
    1000);

// Stop the subscription
dataAcquisitionDevice->setSdcardUploadTaskListCallback(nullptr);
```

## Delete File

Deletes a specified file from the SD card.

```c++
// Delete the specified file
dataAcquisitionDevice->deleteSdcardFile("/record/test.mp4");
```

## Cancel File Operation

Cancels the current file-service operation, such as a download or upload task.

```c++
// Cancel the current file operation
dataAcquisitionDevice->cancelSdcardFileOperation();
```

## Audio Recording Switch

Sets or reads whether device-side firmware recording and host-side recording include audio. For host-side recording, use this switch to decide whether to write an audio track.

```c++
// Enable audio recording
dataAcquisitionDevice->setFwRecordingAudioEnabled(true);
// Read the audio recording switch
bool enabled = dataAcquisitionDevice->isFwRecordingAudioEnabled();
```

## Recording Directory

Sets or reads the SD-card directory used for firmware recording. The directory is a UTF-8 Linux-style path and cannot be changed while recording is in progress.

```c++
// Set the recording directory
dataAcquisitionDevice->setFwRecordingDirectory("/record/custom");
// Read the recording directory
auto directory = dataAcquisitionDevice->getFwRecordingDirectory();
```

## Recording File Name

Sets or reads the file name used for firmware recording. Some device models or firmware versions may not support a custom file name.

```c++
// Set the recording file name
dataAcquisitionDevice->setFwRecordingFileName("session_001.mp4");
// Read the recording file name
auto fileName = dataAcquisitionDevice->getFwRecordingFileName();
```

## Recording Encryption Switch

Sets or reads whether SD-card recording files are encrypted.

```c++
// Enable recording encryption
dataAcquisitionDevice->setSDCardRecordingEncryptionEnabled(true);
// Read the recording encryption switch
bool encrypted = dataAcquisitionDevice->isSDCardRecordingEncryptionEnabled();
```

## Encryption Public Key

Sets or reads the PEM-formatted public key used for SD-card recording encryption. The key length is limited by the device protocol.

```c++
// Set the encryption public key
dataAcquisitionDevice->setSDCardRecordingEncryptionPublicKey(publicKeyPem);
// Read the encryption public key
auto currentKey = dataAcquisitionDevice->getSDCardRecordingEncryptionPublicKey();
```

## Button Recording Directory

Sets or reads whether button-triggered recording uses the configured recording directory. When enabled, button recording and firmware recording share the same effective directory.

```c++
// Enable button recording with the configured directory
dataAcquisitionDevice->setButtonRecordingUseConfigDir(true);
// Read the button recording directory switch
bool useConfigDir = dataAcquisitionDevice->isButtonRecordingUseConfigDir();
```

## Trigger SD Card Image Capture

Triggers the device to capture the current image and save it to the SD card.

```c++
// Trigger SD card image capture
dataAcquisitionDevice->triggerSDCardImageCapture();
```

## Trigger Recording Marker

Writes a marker during recording for later playback or data retrieval. This capability usually requires a newer firmware version.

```c++
// Write a recording marker
dataAcquisitionDevice->triggerRecordingTaskMarker();
```

## Obtain Recording Session Result

Queries the device-side recording result by recording task directory, including information such as recording duration and task status.

```c++
// Query the recording session result
auto result = dataAcquisitionDevice->getRecordingSessionResult("/record/custom/session_001");
```

## Recording Profile List

Reads or sets the stream profile list used by firmware recording. After configuration, device-side recording selects the streams to record according to this list.

```c++
// Read the recording profile list
auto profiles = dataAcquisitionDevice->getFwRecordProfileList();
// Set the recording profile list
dataAcquisitionDevice->setFwRecordProfileList(profiles);
```

## MCAP Topic List

Reads or sets the MCAP topic mapping used by firmware recording. Passing an empty list clears the custom topic configuration.

```c++
// Read the MCAP topic list
auto topics = dataAcquisitionDevice->getFwRecordMcapTopicList();
// Set the MCAP topic list
dataAcquisitionDevice->setFwRecordMcapTopicList(topics);
```

## Obtain Recording Part List

Reads the part directory names from the most recent firmware recording result.

```c++
// Read the recording part list
auto parts = dataAcquisitionDevice->getFwRecordingPartList();
```

## Set Custom Metadata from JSON File

Reads custom metadata from a JSON file and writes it to the device. The SDK parses and compactly serializes the JSON. The serialized content must not exceed 1000 bytes.

```c++
// Set custom metadata from a JSON file
dataAcquisitionDevice->setCustomMetadataFromJsonFile("metadata.json");
```

## Device User Name

Sets or reads the user-defined device name. The name is stored persistently on the device.

```c++
// Set the device user name
dataAcquisitionDevice->setDeviceUserName("EGO-Lab-01");
// Read the device user name
auto name = dataAcquisitionDevice->getDeviceUserName();
```

## Obtain Device Model Type

Reads the device model string.

```c++
// Read the device model
auto model = dataAcquisitionDevice->getDeviceModelType();
```

## Bluetooth Pairing

Reads the Bluetooth pairing records stored on the device, or clears all pairing records. Bluetooth names are not null-terminated, so use the length fields to access valid records.

```c++
// Read the Bluetooth pairing information
auto pairingInfo = dataAcquisitionDevice->getBluetoothPairingInfo();
// Clear Bluetooth pairing records
dataAcquisitionDevice->clearBluetoothPairing();
```

## Wi-Fi Config

Sets or reads the Wi-Fi name and password configured on the device.

```c++
// Set the Wi-Fi configuration
OBWifiConfig config{};
dataAcquisitionDevice->setWifiConfig(config);
// Read the Wi-Fi configuration
auto currentConfig = dataAcquisitionDevice->getWifiConfig();
```

## Wi-Fi Switch

Enables or disables device-side Wi-Fi and reads the current state.

```c++
// Enable device-side Wi-Fi
dataAcquisitionDevice->setWifiEnabled(true);
// Read the Wi-Fi switch state
bool wifiEnabled = dataAcquisitionDevice->isWifiEnabled();
```

## Firmware Log Export Switch

Used to start or stop firmware log export. After export starts, the device pushes log files in packets. Stop the export when it is no longer needed.

```c++
// Start firmware log export
dataAcquisitionDevice->startFirmwareLogExport(callback);

// Stop firmware log export
dataAcquisitionDevice->stopFirmwareLogExport();
```

## Direction Key Callback

Registers a callback for direction key events reported through HID. Pass an empty callback or call the clear interface to stop the subscription.

```c++
// Set the direction key callback
dataAcquisitionDevice->setDirectionKeyCallback([](const OBDirectionKeyInfomation &info) {
    // Handle the direction key event
});

// Stop the subscription
dataAcquisitionDevice->clearDirectionKeyCallback();
```

## Battery Info Callback

Registers a callback for battery information reported through HID. Pass an empty callback or call the clear interface to stop the subscription.

```c++
// Set the battery info callback
dataAcquisitionDevice->setBatteryInfoCallback([](const OBBatteryInfo &info) {
    // Handle the battery information
});

// Stop the subscription
dataAcquisitionDevice->clearBatteryInfoCallback();
```

## EGO State

Registers a callback for EGO state reports received through HID, or reads the current state directly. The state content depends on the device model and firmware version.

```c++
// Set the EGO state callback
dataAcquisitionDevice->setEgoStateCallback([](const OBEgoStateReport &state) {
    // Handle the EGO state
});

// Read the current EGO state
auto state = dataAcquisitionDevice->getEgoState();

// Stop the subscription
dataAcquisitionDevice->clearEgoStateCallback();
```

## Recording Result Callback

Registers a callback for firmware recording results, including the final state, recording directory, and part list. Pass an empty callback or call the clear interface to stop the subscription.

```c++
// Set the recording result callback
dataAcquisitionDevice->setEgoRecordingResultCallback(
    [](const ob::DataAcquisitionDevice::EgoRecordingResult &result) {
        // Handle the recording result
    });

// Stop the subscription
dataAcquisitionDevice->clearEgoRecordingResultCallback();
```
