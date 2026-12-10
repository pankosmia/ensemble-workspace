const localPathPrefix = "_local_/_local_/";

export function isLocalResourcePath(path) {
  return path?.startsWith(localPathPrefix) ?? false;
}

export function getResourceSourcePaths({
  metadata,
  summaries,
  downloadedRemoteUrl,
  hasLocalPath,
}) {
  const currentPath = metadata?.local_path;
  const summaryPaths = Object.keys(summaries ?? {});
  const downloadedFilePath = downloadedRemoteUrl?.split("file://").join("");
  const resourceId =
    downloadedFilePath?.split("/")[6] || currentPath?.split("/")[2];

  const matchingPaths = resourceId
    ? summaryPaths.filter((path) => path.split("/").includes(resourceId))
    : [];

  const matchingLocalPath = matchingPaths.find(isLocalResourcePath);
  const matchingDownloadedPath = matchingPaths.find(
    (path) => !isLocalResourcePath(path),
  );

  const localPathCandidates = hasLocalPath
    ? []
    : summaryPaths.filter(
        (path) =>
          isLocalResourcePath(path) && path.split("/")[2] === resourceId,
      );
  const localPathFallback =
    localPathCandidates.length === 1 ? localPathCandidates[0] : undefined;

  const localCopyPath = hasLocalPath
    ? currentPath
    : (matchingLocalPath ?? localPathFallback);
  const downloadedPath = hasLocalPath ? matchingDownloadedPath : currentPath;

  return { downloadedPath, localCopyPath };
}
