import { useState } from 'react'
import axios from 'axios'
import {
  Upload,
  ScanSearch,
  X,
  Image,
  Loader2,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Recycle
} from 'lucide-react'

import './Scanner.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function Scanner() {
  const [image, setImage] = useState(null)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const [material, setMaterial] = useState('')
  const [recommendations, setRecommendations] = useState([])
  const [recommendLoading, setRecommendLoading] = useState(false)

  // IMAGE UPLOAD
  const handleImageUpload = (event) => {
    const selectedFile = event.target.files[0]

    if (!selectedFile) return

    if (!selectedFile.type.startsWith('image/')) {
      setError('Please select a valid image.')
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.')
      return
    }

    if (image) {
      URL.revokeObjectURL(image)
    }

    setFile(selectedFile)
    setImage(URL.createObjectURL(selectedFile))
    setResult(null)
    setRecommendations([])
    setMaterial('')
    setError('')

    event.target.value = ''
  }

  // REMOVE IMAGE
  const removeImage = () => {
    if (image) {
      URL.revokeObjectURL(image)
    }

    setImage(null)
    setFile(null)
    setResult(null)
    setRecommendations([])
    setMaterial('')
    setError('')
  }

  // AI IMAGE ANALYSIS
  const analyzeImage = async () => {
    if (!file) return

    setLoading(true)
    setError('')
    setResult(null)
    setRecommendations([])
    setMaterial('')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await axios.post(
        `${API_URL}/ai/analyze`,
        formData
      )

      setResult(response.data)

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Could not connect to the backend. Please check whether FastAPI is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  // REUSE RECOMMENDATIONS
  const getRecommendations = async () => {
    if (!result || !material) {
      setError('Please select the material first.')
      return
    }

    setRecommendLoading(true)
    setError('')
    setRecommendations([])

    try {
      const response = await axios.post(
        `${API_URL}/ai/recommend`,
        {
          object_name:
            result.predictions?.[0]?.object || 'Unknown object',
          material: material
        }
      )

      setRecommendations(response.data.recommendations)

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Could not get reuse recommendations. Please try again.'
      )
    } finally {
      setRecommendLoading(false)
    }
  }

  return (
    <section className="scanner-section" id="scanner">

      {/* SECTION HEADING */}
      <div className="scanner-heading">
        <span>AI POWERED TECHNOLOGY</span>

        <h2>Give Your Object a Second Life</h2>

        <p>
          Upload an image, confirm its material and discover
          possible ways to reuse it.
        </p>
      </div>

      <div className="scanner-box">

        {/* IMAGE UPLOAD */}
        {!image ? (
          <label className="upload-area">

            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              hidden
            />

            <div className="upload-icon">
              <Upload size={35} />
            </div>

            <h3>Upload Your Object Image</h3>

            <p>
              Click here to select an image from your device
            </p>

            <span className="upload-button">
              <Image size={18} />
              Choose Image
            </span>

            <small>
              PNG, JPG or WEBP · Maximum 5 MB
            </small>

          </label>
        ) : (

          /* IMAGE PREVIEW */
          <div className="preview-area">

            <button
              className="remove-image"
              onClick={removeImage}
              type="button"
              aria-label="Remove image"
            >
              <X size={20} />
            </button>

            <img
              src={image}
              alt="Uploaded object preview"
            />

            <h3>{file?.name}</h3>

            <p>Image uploaded successfully!</p>

            <button
              className="scan-button"
              onClick={analyzeImage}
              disabled={loading}
              type="button"
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="spin" />
                  Analyzing Image...
                </>
              ) : (
                <>
                  <ScanSearch size={19} />
                  Analyze Image
                </>
              )}
            </button>

          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="scanner-error">
            <AlertCircle size={19} />
            <span>{error}</span>
          </div>
        )}

        {/* AI RESULTS */}
        {result && (
          <div className="analysis-result">

            <h3>
              <CheckCircle size={22} />
              AI Analysis Results
            </h3>

            <p>
              <b>Image:</b> {result.filename}
            </p>

            <div className="prediction-heading">
              <Sparkles size={19} />
              Possible Object Matches
            </div>

            {result.predictions?.map((prediction, index) => (
              <div className="prediction-item" key={index}>

                <span>
                  {index + 1}. {prediction.object}
                </span>

                <strong>
                  {prediction.confidence}%
                </strong>

              </div>
            ))}

            <p className="result-message">
              {result.message}
            </p>

            <small className="result-note">
              AI suggestions may be inaccurate. Please confirm
              the object's identity and material before reuse.
            </small>

            {/* MATERIAL SELECTION */}
            <div className="material-selection">

              <h3>Confirm Your Object Material</h3>

              <select
                value={material}
                onChange={(event) => {
                  setMaterial(event.target.value)
                  setRecommendations([])
                  setError('')
                }}
              >
                <option value="">Select material</option>
                <option value="plastic">Plastic</option>
                <option value="paper">Paper</option>
                <option value="glass">Glass</option>
                <option value="metal">Metal</option>
                <option value="wood">Wood</option>
                <option value="cardboard">Cardboard</option>
              </select>

              <button
                className="recommend-button"
                onClick={getRecommendations}
                disabled={!material || recommendLoading}
                type="button"
              >
                {recommendLoading ? (
                  <>
                    <Loader2 size={19} className="spin" />
                    Finding Ideas...
                  </>
                ) : (
                  <>
                    <Recycle size={19} />
                    Get Reuse Ideas
                  </>
                )}
              </button>

            </div>

            {/* RECOMMENDATION RESULTS */}
            {recommendations.length > 0 && (
              <div className="recommendation-result">

                <h3>
                  <Recycle size={22} />
                  Reuse Recommendations
                </h3>

                {recommendations.map((idea, index) => (
                  <div
                    className="recommendation-item"
                    key={index}
                  >
                    <span>{index + 1}</span>
                    <p>{idea}</p>
                  </div>
                ))}

              </div>
            )}

          </div>
        )}

      </div>
    </section>
  )
}

export default Scanner
