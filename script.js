class AISkinPhotography {
  constructor() {
    this.selectedGender = null;
    this.selectedAge = null;
    this.stream = null;
    this.isCapturing = false;

    this.initializeElements();
    this.attachEventListeners();
  }

  initializeElements() {
    this.cameraPreview = document.getElementById("camera-preview");
    this.cameraPlaceholder = document.getElementById("camera-placeholder");
    this.faceOverlay = document.getElementById("face-overlay");
    this.captureButton = document.getElementById("capture-button");
    this.loading = document.getElementById("loading");
    this.cameraInput = document.getElementById("camera-input");
  }

  attachEventListeners() {
    // Option button selection
    document.querySelectorAll(".option-button").forEach((button) => {
      button.addEventListener("click", (e) => {
        this.selectOption(e.target);
      });
    });

    // Capture button
    this.captureButton.addEventListener("click", () => {
      this.handleCapture();
    });

    // Camera input change
    this.cameraInput.addEventListener("change", (e) => {
      this.handleFileSelect(e);
    });
  }

  selectOption(button) {
    const option = button.dataset.option;
    const value = button.dataset.value;

    // Remove selected class from siblings
    button.parentElement.querySelectorAll(".option-button").forEach((btn) => {
      btn.classList.remove("selected");
    });

    // Add selected class to clicked button
    button.classList.add("selected");

    // Store selection
    if (option === "gender") {
      this.selectedGender = value;
    } else if (option === "age") {
      this.selectedAge = value;
    }

    this.updateCaptureButton();
  }

  updateCaptureButton() {
    const canCapture = this.selectedGender && this.selectedAge;
    this.captureButton.disabled = !canCapture;

    if (canCapture) {
      this.captureButton.textContent = "촬영";
    } else {
      this.captureButton.textContent = "성별과 나이대를 선택해주세요";
    }
  }

  async handleCapture() {
    if (!this.selectedGender || !this.selectedAge) {
      alert("성별과 나이대를 모두 선택해주세요.");
      return;
    }

    try {
      // Request camera access
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
      });

      this.cameraPreview.srcObject = this.stream;
      this.cameraPreview.style.display = "block";
      this.cameraPlaceholder.style.display = "none";
      this.faceOverlay.classList.add("active");

      // Update button to capture mode
      this.captureButton.textContent = "사진 촬영";
      this.captureButton.onclick = () => this.capturePhoto();
    } catch (error) {
      console.error("Camera access denied:", error);
      alert(
        "카메라 접근이 거부되었습니다. 브라우저 설정에서 카메라 권한을 허용해주세요."
      );
    }
  }

  capturePhoto() {
    if (this.isCapturing) return;

    this.isCapturing = true;
    this.captureButton.disabled = true;
    this.captureButton.textContent = "촬영 중...";

    // Create canvas to capture photo
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    canvas.width = this.cameraPreview.videoWidth;
    canvas.height = this.cameraPreview.videoHeight;

    // Draw video frame to canvas
    context.drawImage(this.cameraPreview, 0, 0, canvas.width, canvas.height);

    // Convert to blob and simulate AI analysis
    canvas.toBlob(
      (blob) => {
        this.simulateAIAnalysis(blob);
      },
      "image/jpeg",
      0.8
    );
  }

  simulateAIAnalysis(imageBlob) {
    // Stop camera stream
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
    }

    // Show loading state
    this.showLoading();

    // Simulate AI analysis delay
    setTimeout(() => {
      this.hideLoading();
      this.showResults();
    }, 3000);
  }

  showLoading() {
    this.loading.style.display = "block";
    document.querySelector(".main-content").style.display = "none";
  }

  hideLoading() {
    this.loading.style.display = "none";
  }

  showResults() {
    // In a real application, this would redirect to results page
    // or show results in a modal/overlay
    alert(
      `AI 피부 분석이 완료되었습니다!\n\n선택된 정보:\n- 성별: ${
        this.selectedGender === "female" ? "여성" : "남성"
      }\n- 나이대: ${this.selectedAge}대\n\n분석 결과 페이지로 이동합니다.`
    );

    // Reset for next use
    this.resetInterface();
  }

  resetInterface() {
    this.selectedGender = null;
    this.selectedAge = null;
    this.isCapturing = false;

    // Reset UI
    document.querySelectorAll(".option-button").forEach((btn) => {
      btn.classList.remove("selected");
    });

    this.cameraPreview.style.display = "none";
    this.cameraPlaceholder.style.display = "flex";
    this.faceOverlay.classList.remove("active");

    this.captureButton.disabled = false;
    this.captureButton.textContent = "촬영";
    this.captureButton.onclick = () => this.handleCapture();

    document.querySelector(".main-content").style.display = "block";
  }

  handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.cameraPreview.src = e.target.result;
        this.cameraPreview.style.display = "block";
        this.cameraPlaceholder.style.display = "none";
      };
      reader.readAsDataURL(file);
    }
  }
}

// Initialize the application when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new AISkinPhotography();
});

// Handle page visibility change to stop camera when page is hidden
document.addEventListener("visibilitychange", () => {
  if (document.hidden && window.skinPhotography) {
    if (window.skinPhotography.stream) {
      window.skinPhotography.stream
        .getTracks()
        .forEach((track) => track.stop());
    }
  }
});
