type ShareDevice = Partial<Pick<Navigator, "share" | "canShare">>;

export function canShareStory(file: File, device: ShareDevice) {
  try {
    return typeof device.share === "function" && !!device.canShare?.({ files: [file] });
  } catch {
    return false;
  }
}

// Called directly on tap with the same file displayed in the preview.
export async function shareStory(file: File, device: ShareDevice) {
  if (!device.share) return "unavailable";
  try {
    await device.share({ files: [file] });
    return "sent";
  } catch (reason) {
    return reason instanceof Error && reason.name === "AbortError" ? "cancelled" : "unavailable";
  }
}
