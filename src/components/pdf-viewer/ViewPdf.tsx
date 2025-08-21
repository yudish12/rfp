// ViewPdf.tsx
import usePDFViewer from "~/hooks/usePdfViewer";
import { PDFOptionsBar } from "./PdfOptionsBar";
import React, { act } from "react";
import MemoizedVirtualizedPDF from "./VirtualizedPdf";
import { SecDocument } from "~/types/document";
import { useQuestionStore } from "~/utils/store/questionStore";

interface ViewPdfProps {
  file: SecDocument;
}

export const ViewPdf: React.FC<ViewPdfProps> = ({ file }) => {
  const {
    scrolledIndex,
    setCurrentPageNumber,
    scale,
    setScaleFit,
    numPages,
    setNumPages,
    handleZoomIn,
    handleZoomOut,
    nextPage,
    prevPage,
    scaleText,
    pdfFocusRef,
    goToPage,
    setZoomLevel,
    zoomInEnabled,
    zoomOutEnabled,
  } = usePDFViewer(file);
  const activeQuery = useQuestionStore((state) => state.activeQuery);
  const apiressponse = useQuestionStore((state) =>
    state.apiResponse.find((res) => res.queryIndex === activeQuery)
  );
  const activeChunkIndex = useQuestionStore((state) => state.activeChunkIndex);
  const chunkItem = apiressponse?.chunks[activeChunkIndex];

  return (
    <div className="relative">
      {scaleText && (
        <PDFOptionsBar
          file={file}
          scrolledIndex={scrolledIndex}
          numPages={numPages}
          scaleText={scaleText}
          nextPage={nextPage}
          prevPage={prevPage}
          handleZoomIn={handleZoomIn}
          handleZoomOut={handleZoomOut}
          goToPage={goToPage}
          setZoomLevel={setZoomLevel}
          zoomInEnabled={zoomInEnabled}
          zoomOutEnabled={zoomOutEnabled}
        />
      )}

      <MemoizedVirtualizedPDF
        key={`${file.id}`}
        ref={pdfFocusRef}
        chunkItem={chunkItem}
        file={file}
        activeChunkIndex={activeChunkIndex}
        type={file.type}
        setIndex={setCurrentPageNumber}
        scale={scale}
        setScaleFit={setScaleFit}
        setNumPages={setNumPages}
      />
    </div>
  );
};
