import { useState } from 'react';
import { Upload, Globe, CheckCircle, Loader2, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { uploadToCloudinary } from '../lib/utils';

export const GlobalSourcing = () => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    itemDescription: '',
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.customerName || !formData.customerEmail || !formData.customerPhone || !formData.itemDescription) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);

      let imageUrl = '';
      if (imageFile) {
        imageUrl = await uploadToCloudinary(imageFile);
      }

      const { error } = await supabase.from('global_sourcing_requests').insert({
        customer_name: formData.customerName,
        customer_email: formData.customerEmail,
        customer_phone: formData.customerPhone,
        item_description: formData.itemDescription,
        image_url: imageUrl,
        status: 'pending',
      });

      if (error) throw error;

      setSuccess(true);
      setFormData({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        itemDescription: '',
      });
      setImageFile(null);
      setImagePreview('');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 text-center border border-gray-700">
          <div className="bg-green-500/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>

          <h2 className="text-white text-2xl font-bold mb-2">Request Submitted!</h2>
          <p className="text-gray-400 mb-6">
            We've received your global sourcing request. Our team will review it and contact you within 24-48 hours with a quote.
          </p>

          <button
            onClick={() => setSuccess(false)}
            className="w-full bg-gradient-to-r from-[#D4AF37] to-orange-500 text-[#121212] font-bold py-3 rounded-lg hover:shadow-lg transition-all"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center bg-gradient-to-br from-[#D4AF37] to-orange-500 p-4 rounded-2xl mb-6">
            <Globe className="w-8 h-8 text-[#121212]" />
          </div>

          <h1 className="text-white text-4xl font-bold mb-4">Global Sourcing Service</h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Can't find what you're looking for? We'll source premium catering equipment from manufacturers worldwide and deliver it to your doorstep in Lagos.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="bg-[#D4AF37]/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Globe className="w-6 h-6 text-[#D4AF37]" />
            </div>
            <h3 className="text-white font-bold text-lg mb-2">Global Network</h3>
            <p className="text-gray-400 text-sm">
              Access to trusted manufacturers and suppliers across Europe, Asia, and the Americas
            </p>
          </div>

          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="bg-[#D4AF37]/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <CheckCircle className="w-6 h-6 text-[#D4AF37]" />
            </div>
            <h3 className="text-white font-bold text-lg mb-2">Quality Guaranteed</h3>
            <p className="text-gray-400 text-sm">
              We verify all equipment before shipping to ensure it meets international standards
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 border border-gray-700">
          <h2 className="text-white text-2xl font-bold mb-6">Submit Your Request</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Your Name *</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData({ ...formData, customerName: e.target.value })
                  }
                  className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-[#D4AF37]"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Email Address *</label>
                <input
                  type="email"
                  required
                  value={formData.customerEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, customerEmail: e.target.value })
                  }
                  className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-[#D4AF37]"
                  placeholder="john@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-400 text-sm mb-2">Phone Number *</label>
              <input
                type="tel"
                required
                value={formData.customerPhone}
                onChange={(e) =>
                  setFormData({ ...formData, customerPhone: e.target.value })
                }
                className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-[#D4AF37]"
                placeholder="08012345678"
              />
            </div>

            <div>
              <label className="block text-gray-400 text-sm mb-2">
                Item Description *
              </label>
              <textarea
                required
                value={formData.itemDescription}
                onChange={(e) =>
                  setFormData({ ...formData, itemDescription: e.target.value })
                }
                rows={6}
                className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-[#D4AF37] resize-none"
                placeholder="Describe the equipment you're looking for: brand, model, specifications, quantity, etc."
              />
            </div>

            <div>
              <label className="block text-gray-400 text-sm mb-2">
                <ImageIcon className="w-4 h-4 inline mr-1" />
                Upload Reference Image (Optional)
              </label>

              <div className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center hover:border-[#D4AF37] transition-colors cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />

                <label htmlFor="image-upload" className="cursor-pointer">
                  {imagePreview ? (
                    <div className="space-y-4">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-48 mx-auto rounded-lg"
                      />
                      <p className="text-gray-400 text-sm">Click to change image</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Upload className="w-12 h-12 text-gray-600 mx-auto" />
                      <div>
                        <p className="text-white font-medium mb-1">
                          Click to upload image
                        </p>
                        <p className="text-gray-400 text-sm">
                          PNG, JPG up to 10MB
                        </p>
                      </div>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <div className="bg-orange-900/20 border border-orange-700/50 rounded-lg p-4">
              <p className="text-orange-400 text-sm">
                <strong>Note:</strong> After submitting your request, our sourcing team will research the best options and provide you with a detailed quote including product cost, international shipping, and import duties within 24-48 hours.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#D4AF37] to-orange-500 text-[#121212] font-bold py-4 rounded-lg hover:shadow-lg hover:shadow-orange-500/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting Request...
                </>
              ) : (
                <>
                  <Globe className="w-5 h-5" />
                  Submit Sourcing Request
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
