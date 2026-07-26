import { BaseBoxShapeUtil, T } from 'tldraw'

/**
 * ColorBlockShape — custom tldraw shape that renders an arbitrary hex fill.
 *
 * Why this exists: native tldraw geo shapes only accept ~13 named colour tokens.
 * This shape renders as a real DOM div, so any hex colour works and the shape
 * remains fully editable (move, resize, delete).
 *
 * Extends BaseBoxShapeUtil so that getGeometry (Rectangle2d), onResize, and
 * snap-geometry are all handled automatically via props.w / props.h.
 *
 * Verified against tldraw v5 API (@tldraw/editor BaseBoxShapeUtil, T validators).
 */
export class ColorBlockShapeUtil extends BaseBoxShapeUtil {
  static type = 'color-block'

  static props = {
    w: T.number,
    h: T.number,
    fill: T.string,
    stroke: T.string,
    strokeWidth: T.number,
    cornerRadius: T.number,
    text: T.string,
    textColor: T.string,
    fontSize: T.number,
    fontWeight: T.string,
    textAlign: T.string,
    padding: T.number,
  }

  getDefaultProps() {
    return {
      w: 200,
      h: 100,
      fill: '#ffffff',
      stroke: 'none',
      strokeWidth: 1,
      cornerRadius: 0,
      text: '',
      textColor: '#000000',
      fontSize: 16,
      fontWeight: 'normal',
      textAlign: 'left',
      padding: 12,
    }
  }

  component(shape) {
    const {
      w,
      h,
      fill,
      stroke,
      strokeWidth,
      cornerRadius,
      text,
      textColor,
      fontSize,
      fontWeight,
      textAlign,
      padding,
    } = shape.props

    const hasBorder = stroke && stroke !== 'none'

    const containerStyle = {
      width: w,
      height: h,
      backgroundColor: fill,
      borderRadius: cornerRadius,
      border: hasBorder ? `${strokeWidth}px solid ${stroke}` : 'none',
      boxSizing: 'border-box',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent:
        textAlign === 'center'
          ? 'center'
          : textAlign === 'right'
          ? 'flex-end'
          : 'flex-start',
      padding: padding,
      pointerEvents: 'none',
      userSelect: 'none',
    }

    const textStyle = {
      color: textColor,
      fontSize: fontSize,
      fontWeight: fontWeight,
      fontFamily: 'system-ui, -apple-system, sans-serif',
      lineHeight: 1.35,
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      textAlign: textAlign,
      margin: 0,
      padding: 0,
      width: '100%',
    }

    return (
      <div style={containerStyle}>
        {text ? <p style={textStyle}>{text}</p> : null}
      </div>
    )
  }

  getIndicatorPath(shape) {
    const { w, h, cornerRadius } = shape.props
    const path = new Path2D()
    if (cornerRadius > 0) {
      const r = Math.min(cornerRadius, w / 2, h / 2)
      path.moveTo(r, 0)
      path.lineTo(w - r, 0)
      path.arcTo(w, 0, w, r, r)
      path.lineTo(w, h - r)
      path.arcTo(w, h, w - r, h, r)
      path.lineTo(r, h)
      path.arcTo(0, h, 0, h - r, r)
      path.lineTo(0, r)
      path.arcTo(0, 0, r, 0, r)
      path.closePath()
    } else {
      path.rect(0, 0, w, h)
    }
    return path
  }
}
