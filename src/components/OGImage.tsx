interface OGImageProps {
  title: string;
  author?: string;
  date?: string;
  backgroundColor?: string;
  textColor?: string;
}

export function OGImage({
  title,
  author,
  date,
  backgroundColor = "#1a1a1a",
  textColor = "white",
}: OGImageProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        backgroundColor,
        color: textColor,
        padding: "120px",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          height: "100%",
          gap: "80px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
          }}
        >
          <h1
            style={{
              fontSize: "120px",
              lineHeight: 1.1,
              margin: 0,
            }}
          >
            {title}
          </h1>
        </div>

        {(author || date) && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "80px",
              color: "#888",
            }}
          >
            {author && <div style={{ display: "flex" }}>By {author}</div>}
            {date && <div style={{ display: "flex" }}>{date}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
