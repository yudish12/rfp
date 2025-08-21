import { ViewPdf } from "~/components/pdf-viewer/ViewPdf";
import { useMultiplePdfs } from "../../hooks/useMultiplePdfs";
import { type SecDocument } from "~/types/document";
import cx from "classnames";
interface DisplayMultiplePdfsProps {
  fileUrls: SecDocument[];
}

export const DisplayMultiplePdfs: React.FC<DisplayMultiplePdfsProps> = ({
  fileUrls,
}) => {
  const { isActivePdf } = useMultiplePdfs(fileUrls);

  return (
    <>
      <div className="flex h-full w-full items-start justify-center ">
        {fileUrls.map((file) => {
          return (
            <div
              key={`viewing-${file.url}`}
              className={cx({ hidden: !isActivePdf(file) }, "w-full")}
            >
              <ViewPdf file={file} />
            </div>
          );
        })}
      </div>
    </>
  );
};

export default DisplayMultiplePdfs;
