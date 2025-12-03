import Barcode from "react-jsbarcode" 
import { useRef, useEffect } from "react"
import { useBarcodeDispatch } from "./BarcodeContext"

const BarcodeLabel = ({ itemName, distributorName, sellQuantity, uom, barcodeDims: { height, textSize, marginX } }) => { 
    const dispatch = useBarcodeDispatch()

    const barcodeParentRef = useRef(null)

    // Create concatenated barcode value: "sellQuantity itemName"
    const value = sellQuantity && itemName ? `${sellQuantity} ${itemName}` : itemName
    // Create display label: "(sellQuantity) itemName"
    const displayLabel = sellQuantity && itemName ? `(${sellQuantity}) ${itemName}` : itemName

    const options = {
        width: 3,
        height,
        displayValue: false,
        margin: 0
    }
    const wrapperStyle = {
        border: "white 2px solid",
        backgroundColor: "white",
        height: "100%",
        width: "100%",
        minWidth: 0,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        flex: "1 1 auto",
        padding: `${marginX}px`,
        overflow: "hidden",
        justifyContent: "center",
        alignItems: "center"
    }

    useEffect(() => {
        dispatch({
            type: "SET_BARCODE_REF",
            ref: barcodeParentRef.current
        })
    }, [barcodeParentRef, dispatch])


    return (
        <>
            <div id='parent-of-barcode-ref' className='barcode-wrapper' style={wrapperStyle} ref={barcodeParentRef}>
                {value ? (
                    <>
                        <div className='above-barcode' style={{
                            width: "100%",
                            display: "flex",
                            justifyContent: "center",
                            marginBottom: "2px"
                        }}>
                            <div className='barcode-content-above' style={{
                                fontSize: `${textSize}px`,
                                fontFamily: "sans-serif",
                                color: "black",
                                fontWeight: "bold"
                            }}>
                                {displayLabel || 'Barcode Content'}
                            </div>
                        </div>
                        <div className='barcode-container' style={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            maxWidth: "100%",
                            maxHeight: "70%",
                            overflow: "hidden"
                        }}>
                            <Barcode value={value} options={options} />
                        </div>
                        <div className='below-barcode' style={{
                            width: "100%",
                            display: "flex",
                            justifyContent: "space-between",
                            marginTop: "2px"
                        }}>
                            <div className='uom-display' style={{
                                fontSize: `${textSize}px`,
                                fontFamily: "sans-serif",
                                color: "black"
                            }}>
                                {uom || 'UoM'}
                            </div>
                            <div className='distributor-name' style={{
                                textAlign: "right",
                                fontSize: `${textSize}px`,
                                fontFamily: "sans-serif",
                                color: "black"
                            }}>
                                {distributorName || 'Distributor Name'}
                            </div>
                        </div>
                    </>
                ) : (
                    <span className='barcode-placeholder d-inline-flex p-0 text-center w-100 align-self-center'>
                        Input item #
                    </span>
                )}
            </div>
        </>
    )
}
export default BarcodeLabel
