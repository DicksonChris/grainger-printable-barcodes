import { saveSvgAsPng } from "save-svg-as-png"
import { RiSave3Fill } from "react-icons/ri"
import { useBarcode } from "./BarcodeContext"
import timeout from "../utils/timeout"

const SaveBarcode = ({ itemName, setShowAlert, setAlertText }) => {
    const contextElement = useBarcode()

    return (
        <RiSave3Fill
            id='save-barcode-button'
            title='Download barcode as image'
            className='btn link-danger p-0 m-0'
            flex='1'
            onClick={(event) => {
                event.preventDefault()
                if (timeout(itemName, setShowAlert, setAlertText)) {
                    return
                }

                // Get all the elements we need to capture
                const svg = contextElement.querySelector("svg")
                const barcodeContentAboveEl = contextElement.querySelector(".barcode-content-above")
                const distributorNameEl = contextElement.querySelector(".distributor-name")
                const uomEl = contextElement.querySelector(".uom-display")
                
                if (svg) {
                    // Get actual element positions and spacing from the rendered page
                    const wrapperRect = contextElement.getBoundingClientRect()
                    const barcodeContainer = contextElement.querySelector(".barcode-container")
                    const aboveBarcode = contextElement.querySelector(".above-barcode")
                    const belowBarcode = contextElement.querySelector(".below-barcode")
                    
                    // Calculate actual dimensions and spacing
                    const barcodeRect = barcodeContainer.getBoundingClientRect()
                    const aboveRect = aboveBarcode ? aboveBarcode.getBoundingClientRect() : null
                    const belowRect = belowBarcode ? belowBarcode.getBoundingClientRect() : null
                    
                    // Use actual measurements
                    const totalWidth = wrapperRect.width
                    const totalHeight = wrapperRect.height
                    
                    // Calculate relative positions within the wrapper
                    const aboveHeight = aboveRect ? (aboveRect.bottom - wrapperRect.top) : 0
                    const barcodeTop = barcodeRect.top - wrapperRect.top
                    const barcodeWidth = barcodeRect.width
                    const barcodeHeight = barcodeRect.height
                    const belowTop = belowRect ? (belowRect.top - wrapperRect.top) : totalHeight
                    
                    // Create wrapper SVG
                    const wrapperSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
                    wrapperSvg.setAttribute("width", totalWidth)
                    wrapperSvg.setAttribute("height", totalHeight)
                    wrapperSvg.setAttribute("xmlns", "http://www.w3.org/2000/svg")
                    
                    // Add white background
                    const background = document.createElementNS("http://www.w3.org/2000/svg", "rect")
                    background.setAttribute("width", "100%")
                    background.setAttribute("height", "100%")
                    background.setAttribute("fill", "white")
                    wrapperSvg.appendChild(background)
                    
                    // Add barcode content above barcode if exists - use actual position
                    if (barcodeContentAboveEl && barcodeContentAboveEl.textContent.trim() && aboveRect) {
                        const textElement = document.createElementNS("http://www.w3.org/2000/svg", "text")
                        const computedStyle = window.getComputedStyle(barcodeContentAboveEl)
                        const textY = (aboveRect.top + aboveRect.bottom) / 2 - wrapperRect.top + 5
                        textElement.setAttribute("x", totalWidth / 2)
                        textElement.setAttribute("y", textY)
                        textElement.setAttribute("text-anchor", "middle")
                        textElement.setAttribute("font-family", computedStyle.fontFamily)
                        textElement.setAttribute("font-size", computedStyle.fontSize)
                        textElement.setAttribute("font-weight", computedStyle.fontWeight)
                        textElement.setAttribute("fill", "black")
                        textElement.textContent = barcodeContentAboveEl.textContent
                        wrapperSvg.appendChild(textElement)
                    }
                    
                    // Clone and properly scale the actual barcode SVG - use actual position
                    const clonedSvg = svg.cloneNode(true)
                    const svgGroup = document.createElementNS("http://www.w3.org/2000/svg", "g")
                    
                    // Get the original SVG dimensions
                    const originalWidth = parseFloat(svg.getAttribute("width")) || svg.getBBox().width
                    const originalHeight = parseFloat(svg.getAttribute("height")) || svg.getBBox().height
                    
                    // Calculate scale to fit the actual displayed barcode dimensions
                    const scaleX = barcodeWidth / originalWidth
                    const scaleY = barcodeHeight / originalHeight
                    
                    // Position barcode using actual position from page
                    const barcodeX = barcodeRect.left - wrapperRect.left
                    const barcodeY = barcodeRect.top - wrapperRect.top
                    svgGroup.setAttribute("transform", `translate(${barcodeX}, ${barcodeY}) scale(${scaleX}, ${scaleY})`)
                    
                    // Move all children from cloned SVG to group
                    while (clonedSvg.firstChild) {
                        svgGroup.appendChild(clonedSvg.firstChild)
                    }
                    wrapperSvg.appendChild(svgGroup)
                    
                    // Add UoM and barcode content using actual positions
                    if (uomEl && uomEl.textContent.trim() && belowRect) {
                        const uomRect = uomEl.getBoundingClientRect()
                        const uomTextElement = document.createElementNS("http://www.w3.org/2000/svg", "text")
                        const uomStyle = window.getComputedStyle(uomEl)
                        uomTextElement.setAttribute("x", uomRect.left - wrapperRect.left)
                        uomTextElement.setAttribute("y", (uomRect.top + uomRect.bottom) / 2 - wrapperRect.top + 5)
                        uomTextElement.setAttribute("text-anchor", "start")
                        uomTextElement.setAttribute("font-family", uomStyle.fontFamily)
                        uomTextElement.setAttribute("font-size", uomStyle.fontSize)
                        uomTextElement.setAttribute("fill", "black")
                        uomTextElement.textContent = uomEl.textContent
                        wrapperSvg.appendChild(uomTextElement)
                    }
                    
                    if (distributorNameEl && distributorNameEl.textContent.trim() && belowRect) {
                        const contentRect = distributorNameEl.getBoundingClientRect()
                        const contentTextElement = document.createElementNS("http://www.w3.org/2000/svg", "text")
                        const contentStyle = window.getComputedStyle(distributorNameEl)
                        contentTextElement.setAttribute("x", contentRect.right - wrapperRect.left)
                        contentTextElement.setAttribute("y", (contentRect.top + contentRect.bottom) / 2 - wrapperRect.top + 5)
                        contentTextElement.setAttribute("text-anchor", "end")
                        contentTextElement.setAttribute("font-family", contentStyle.fontFamily)
                        contentTextElement.setAttribute("font-size", contentStyle.fontSize)
                        contentTextElement.setAttribute("fill", "black")
                        contentTextElement.textContent = distributorNameEl.textContent
                        wrapperSvg.appendChild(contentTextElement)
                    }
                    
                    saveSvgAsPng(wrapperSvg, `${itemName}-barcode.png`, {
                        scale: 8,
                        backgroundColor: "white",
                        width: totalWidth,
                        height: totalHeight
                    })
                }
            }}
            onMouseDown={(event) => {
                event.preventDefault()
            }}
        />
    )
}

export default SaveBarcode
